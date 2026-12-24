import { ediv } from "@/styles/ediv-tokens";
import { GROUND, type Leaf, type TreeLayout } from "./layout";
import { blend, clamp, curveDirection, curvePoint, easeOutBack, lerp, mixHex, smoothstep, type Curve } from "./math";

/** Everything that changes from one frame to the next. */
export type TreeFrame = {
  /** Seconds, for the idle sway. */
  time: number;
  /** 0 = seed, 1 = trunk at full height. */
  trunk: number;
  /** Growth of each limb, 0–1. */
  limbs: ArrayLike<number>;
  /** Emphasis of each tuft: 1 = full color, 0 = faded. */
  emphasis: ArrayLike<number>;
  /** Sideways push, about -1 to 1. */
  wind: number;
  /** How agitated the leaves are, 0–1. */
  gust: number;
  /** Limb that carries the sap, or -1. */
  active: number;
  /** Pointer in stage units: how far it pushes the leaves, and how much; `force` 0 disables it. */
  pointer: { x: number; y: number; reach: number; force: number };
  /** Share of the leaves to draw, for small stages. */
  density: number;
  /** Draws the midrib of the front leaves. */
  veins: boolean;
};

/** Maps stage units (0–1000) to canvas pixels. */
export type View = { scale: number; left: number; top: number };

const FADE_STEPS = 6;

const wood = ediv.text;
const twigWood = mixHex(ediv.text, ediv.muted, 0.35);
const rootWood = mixHex(ediv.muted, ediv.graphicSurface, 0.35);

/** Leaf tones per depth, from back to front, built only from the palette. */
const tones = [
  [mixHex(ediv.accent, ediv.graphicSurface, 0.66), mixHex(ediv.green, ediv.graphicSurface, 0.6), mixHex(ediv.accent, ediv.graphicSurface, 0.52)],
  [mixHex(ediv.green, ediv.graphicSurface, 0.3), mixHex(ediv.accent, ediv.graphicSurface, 0.36), mixHex(ediv.primary, ediv.graphicSurface, 0.2)],
  [ediv.green, ediv.accent, mixHex(ediv.green, ediv.graphicSurface, 0.14)],
];

/** Each tone also exists faded, for the tufts out of focus. */
const fadedTones = tones.map((depth) =>
  depth.map((tone) =>
    Array.from({ length: FADE_STEPS }, (_, step) => mixHex(mixHex(tone, ediv.graphicSurface, 0.7), tone, step / (FADE_STEPS - 1))),
  ),
);

const veinColor = mixHex(ediv.green, ediv.graphicSurface, 0.55);

/** Leaf drawn along the x axis, one unit long. */
export function traceLeaf(target: Path2D | CanvasRenderingContext2D) {
  target.moveTo(0, 0);
  target.bezierCurveTo(0.18, -0.3, 0.62, -0.3, 1, 0);
  target.bezierCurveTo(0.62, 0.3, 0.18, 0.3, 0, 0);
}

type Bend = (x: number, y: number) => { x: number; y: number };

/** Draws one frame. The context must already map stage units (0–1000) to pixels. */
export function drawTree(ctx: CanvasRenderingContext2D, layout: TreeLayout, frame: TreeFrame, leafPath: Path2D) {
  const base = ctx.getTransform();
  const view: View = { scale: base.a, left: base.e, top: base.f };
  const grown = average(frame.limbs);
  const trunk = clamp(frame.trunk);
  if (trunk <= 0) return;

  const sway = Math.sin(frame.time * 0.85) * 5 + Math.sin(frame.time * 1.63 + 1.2) * 2.6 + frame.wind * 58;
  const shiver = 1.8 + frame.gust * 5;
  const bend: Bend = (x, y) => {
    const height = clamp((GROUND - y) / 700, 0, 1.2);
    const dx = sway * height * height + Math.sin(frame.time * 1.35 + x * 0.013 + y * 0.007) * shiver * height;
    return { x: x + dx, y: y + Math.abs(dx) * 0.06 };
  };

  // Roots spread first, then stay under the ground line.
  ctx.fillStyle = rootWood;
  for (const root of layout.roots) {
    taper(ctx, root.curve, smoothstep(trunk * 1.3), root.width * lerp(0.45, 1, grown), 2, still);
  }

  const leaves = layout.leaves;
  let cursor = drawLeaves(ctx, view, leaves, 0, 0, layout, frame, bend, leafPath);
  ctx.setTransform(base);

  // Wood gets thicker as more limbs appear.
  const girth = lerp(0.5, 1, smoothstep(grown * 1.15));
  ctx.fillStyle = twigWood;
  for (const twig of layout.twigs) {
    const limbGrowth = frame.limbs[twig.layer] ?? 0;
    const growth = smoothstep((limbGrowth - twig.at * 0.72) / 0.3);
    if (growth > 0) taper(ctx, twig.curve, growth, twig.width, 2.4, bend);
  }
  ctx.fillStyle = wood;
  for (const limb of layout.limbs) {
    const growth = clamp((frame.limbs[limb.layer] ?? 0) / 0.82);
    if (growth <= 0) continue;
    const width = limb.width * lerp(0.62, 1, growth) * lerp(0.72, 1, girth);
    taper(ctx, limb.curve, growth, width, 3.2, bend);
    // Rounds the joint with the trunk.
    const joint = bend(limb.curve[0].x, limb.curve[0].y);
    ctx.beginPath();
    ctx.arc(joint.x, joint.y, width / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // The leader only climbs as high as the limbs already need.
  drawTrunk(ctx, layout.trunk, trunk * lerp(0.6, 1, smoothstep(grown * 1.5)), girth, bend);

  if (frame.active >= 0) drawSap(ctx, layout, frame, bend);

  cursor = drawLeaves(ctx, view, leaves, cursor, 1, layout, frame, bend, leafPath);
  drawLeaves(ctx, view, leaves, cursor, 2, layout, frame, bend, leafPath);
  ctx.setTransform(base);
}

const still: Bend = (x, y) => ({ x, y });

/** Leaves are sorted by depth; draws one depth and returns where the next one starts. */
function drawLeaves(
  ctx: CanvasRenderingContext2D,
  view: View,
  leaves: Leaf[],
  from: number,
  depth: number,
  layout: TreeLayout,
  frame: TreeFrame,
  bend: Bend,
  leafPath: Path2D,
): number {
  const byLayer = layerEmphasis(layout, frame);
  const emphasisOf = (leaf: Leaf) => clamp((leaf.tuft >= 0 ? frame.emphasis[leaf.tuft] : byLayer[leaf.layer]) ?? 1);
  let color = "";
  let index = from;
  for (; index < leaves.length && leaves[index].depth === depth; index += 1) {
    const leaf = leaves[index];
    if (frame.density < 1 && (index * 0.618034) % 1 > frame.density) continue;

    const growth = frame.limbs[leaf.layer] ?? 0;
    const open = easeOutBack((growth - leaf.birth) / 0.14);
    if (growth <= leaf.birth || open <= 0.01) continue;

    // While it opens, the leaf slides out from the middle of its tuft.
    const tuft = leaf.tuft >= 0 ? layout.tufts[leaf.tuft] : null;
    const slide = Math.min(1, open);
    const homeX = tuft ? lerp(tuft.x, leaf.x, slide) : leaf.x;
    const homeY = tuft ? lerp(tuft.y, leaf.y, slide) : leaf.y;
    const point = bend(homeX, homeY);

    let angle = leaf.angle + Math.sin(frame.time * 1.9 + leaf.phase) * (0.07 + frame.gust * 0.34) + frame.wind * 0.55;
    if (frame.pointer.force > 0) {
      const dx = point.x - frame.pointer.x;
      const dy = point.y - frame.pointer.y;
      const reach = Math.hypot(dx, dy) || 1;
      const push = clamp(1 - reach / frame.pointer.reach) * frame.pointer.force;
      if (push > 0) {
        point.x += (dx / reach) * push * 46;
        point.y += (dy / reach) * push * 46;
        angle += push * 0.9;
      }
    }

    const emphasis = emphasisOf(leaf);
    const tone = fadedTones[depth][leaf.tone][Math.round(emphasis * (FADE_STEPS - 1))];
    if (tone !== color) ctx.fillStyle = color = tone;
    place(ctx, view, point.x, point.y, angle, leaf.size * open);
    ctx.fill(leafPath);

    if (frame.veins && depth === 2 && emphasis > 0.6) drawVein(ctx);
  }
  return index;
}

/** A leaf carried by the wind. */
export type LooseLeaf = {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  angle: number;
  spin: number;
  size: number;
  tone: number;
  /** Seconds since it left the tree. */
  life: number;
};

export function drawLooseLeaf(ctx: CanvasRenderingContext2D, view: View, leaf: LooseLeaf, leafPath: Path2D) {
  // Fades in as it lets go and out before touching the ground.
  const alpha = clamp(leaf.life * 5) * clamp((GROUND - leaf.y) / 90);
  drawLeaf(ctx, view, leafPath, leaf, 1, alpha);
}

/** One leaf on its own, in the same tones as the tree. Leaves the context's alpha and matrix changed. */
export function drawLeaf(
  ctx: CanvasRenderingContext2D,
  view: View,
  leafPath: Path2D,
  leaf: Pick<Leaf, "x" | "y" | "angle" | "size" | "tone">,
  depth: Leaf["depth"],
  alpha: number,
  vein = false,
) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = tones[depth][leaf.tone];
  place(ctx, view, leaf.x, leaf.y, leaf.angle, leaf.size);
  ctx.fill(leafPath);
  if (vein) drawVein(ctx);
}

/** Puts the unit leaf at a point of the stage, turned and scaled. */
function place(ctx: CanvasRenderingContext2D, view: View, x: number, y: number, angle: number, size: number) {
  const cos = Math.cos(angle) * size * view.scale;
  const sin = Math.sin(angle) * size * view.scale;
  ctx.setTransform(cos, sin, -sin, cos, view.left + x * view.scale, view.top + y * view.scale);
}

function drawVein(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = veinColor;
  ctx.lineWidth = 0.028;
  ctx.beginPath();
  ctx.moveTo(0.1, 0);
  ctx.lineTo(0.8, 0);
  ctx.stroke();
}

/** Leaves without a tuft follow the strongest tuft of their limb. */
function layerEmphasis(layout: TreeLayout, frame: TreeFrame): number[] {
  const strongest: number[] = [];
  layout.tufts.forEach(({ layer }, index) => {
    strongest[layer] = Math.max(strongest[layer] ?? 0, frame.emphasis[index] ?? 1);
  });
  return strongest;
}

/** Fills a curve that gets thinner towards the end, drawn up to `growth`. */
function taper(ctx: CanvasRenderingContext2D, curve: Curve, growth: number, from: number, to: number, bend: Bend) {
  if (growth <= 0.004) return;
  const steps = Math.max(5, Math.round(26 * growth));
  const left: number[] = [];
  const right: number[] = [];
  for (let step = 0; step <= steps; step += 1) {
    const t = (step / steps) * growth;
    const raw = curvePoint(curve, t);
    const point = bend(raw.x, raw.y);
    const direction = curveDirection(curve, Math.max(0.001, t));
    const tip = clamp((growth - t) / 0.16);
    const half = (lerp(from, to, Math.pow(t, 0.72)) / 2) * Math.max(0.12, Math.sqrt(tip));
    left.push(point.x - direction.y * half, point.y + direction.x * half);
    right.push(point.x + direction.y * half, point.y - direction.x * half);
  }
  ctx.beginPath();
  ctx.moveTo(left[0], left[1]);
  for (let index = 2; index < left.length; index += 2) ctx.lineTo(left[index], left[index + 1]);
  for (let index = right.length - 2; index >= 0; index -= 2) ctx.lineTo(right[index], right[index + 1]);
  ctx.closePath();
  ctx.fill();
}

/** Trunk with a flare at the ground. */
function drawTrunk(ctx: CanvasRenderingContext2D, curve: Curve, growth: number, girth: number, bend: Bend) {
  const steps = 30;
  const reach = smoothstep(growth);
  const left: number[] = [];
  const right: number[] = [];
  for (let step = 0; step <= steps; step += 1) {
    const t = (step / steps) * reach;
    const raw = curvePoint(curve, t);
    const point = bend(raw.x, raw.y);
    // The base stays flat on the ground.
    const direction = blend({ x: 0, y: -1 }, curveDirection(curve, Math.max(0.001, t)), clamp(t * 6));
    const flare = Math.exp(-t * 13) * 46;
    const tip = Math.sqrt(clamp((reach - t) / 0.2));
    const half = ((lerp(52, 15, Math.pow(t, 0.8)) + flare) / 2) * girth * Math.max(0.1, tip);
    left.push(point.x - direction.y * half, point.y + direction.x * half);
    right.push(point.x + direction.y * half, point.y - direction.x * half);
  }
  ctx.beginPath();
  ctx.moveTo(left[0], left[1]);
  for (let index = 2; index < left.length; index += 2) ctx.lineTo(left[index], left[index + 1]);
  for (let index = right.length - 2; index >= 0; index -= 2) ctx.lineTo(right[index], right[index + 1]);
  ctx.closePath();
  ctx.fill();
}

/** Points of light that climb the trunk and feed the limb being shown. */
function drawSap(ctx: CanvasRenderingContext2D, layout: TreeLayout, frame: TreeFrame, bend: Bend) {
  const limb = layout.limbs.find((item) => item.layer === frame.active);
  const growth = clamp((frame.limbs[frame.active] ?? 0) / 0.82);
  if (!limb || growth < 0.05) return;
  ctx.fillStyle = ediv.graphicSurface;
  const count = 5;
  for (let index = 0; index < count; index += 1) {
    const travel = (frame.time * 0.26 + index / count) % 1;
    const onTrunk = travel < 0.45;
    const t = onTrunk ? (travel / 0.45) * limb.origin : ((travel - 0.45) / 0.55) * growth * 0.92;
    const raw = curvePoint(onTrunk ? layout.trunk : limb.curve, t);
    const point = bend(raw.x, raw.y);
    const fade = Math.sin(travel * Math.PI);
    ctx.globalAlpha = 0.25 + fade * 0.75;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 3.1 + fade * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function average(values: ArrayLike<number>): number {
  if (values.length === 0) return 0;
  let sum = 0;
  for (let index = 0; index < values.length; index += 1) sum += values[index];
  return sum / values.length;
}
