import { blend, clamp, createRandom, curveDirection, curvePoint, lerp, unit, type Curve, type Point } from "./math";

/** The tree is laid out on a 1000 × 1000 stage, the same box as the ring. */
export const STAGE = 1000;
export const GROUND = 806;

/** Crown: the ellipse that holds the center of every tuft. */
const CROWN = { x: 500, y: 372, rx: 372, ry: 262 };
/** Name tags: size in stage units for a font of `LABEL_FONT` units. */
export const LABEL_FONT = 22.5;
const LABEL_HEIGHT = LABEL_FONT * 1.95;
const labelWidth = (name: string) => (name.length * 0.57 + 1.5) * LABEL_FONT;

/** Radius of the thin orbit around the ring, drawn by RingArt. */
export const ORBIT = 494;

/** Point where the limbs seem to come from; used to split the crown in sectors. */
const PIVOT = { x: 500, y: 640 };

export type TreeLayer = { id: string; skills: readonly { name: string }[] };

/** One main limb per layer of skills. */
export type Limb = {
  layer: number;
  curve: Curve;
  width: number;
  /** Height on the trunk where the limb starts (0 = ground, 1 = top). */
  origin: number;
};

/** Thinner branch that leaves a limb and carries one tuft. */
export type Twig = { layer: number; curve: Curve; width: number; at: number };

/** Group of leaves of one skill. */
export type Tuft = {
  layer: number;
  skill: number;
  name: string;
  x: number;
  y: number;
  radius: number;
  /** Growth of the limb at which the tuft starts to open. */
  birth: number;
  /** Name tag: center and size, already free of overlaps. */
  label: { x: number; y: number; width: number; height: number };
};

export type Leaf = {
  /** Index in `tufts`, or -1 for leaves that only fill the crown. */
  tuft: number;
  layer: number;
  x: number;
  y: number;
  angle: number;
  size: number;
  /** 0 = back, 1 = middle, 2 = front. */
  depth: 0 | 1 | 2;
  tone: number;
  birth: number;
  phase: number;
};

export type TreeLayout = {
  trunk: Curve;
  roots: { curve: Curve; width: number }[];
  limbs: Limb[];
  twigs: Twig[];
  tufts: Tuft[];
  leaves: Leaf[];
};

const TRUNK: Curve = [
  { x: 500, y: GROUND + 2 },
  { x: 499, y: 704 },
  { x: 514, y: 606 },
  { x: 500, y: 486 },
];

const ROOTS: { curve: Curve; width: number }[] = [
  { curve: [{ x: 492, y: 800 }, { x: 440, y: 812 }, { x: 392, y: 818 }, { x: 322, y: 862 }], width: 22 },
  { curve: [{ x: 508, y: 800 }, { x: 560, y: 812 }, { x: 612, y: 816 }, { x: 690, y: 856 }], width: 22 },
  { curve: [{ x: 496, y: 804 }, { x: 470, y: 836 }, { x: 452, y: 852 }, { x: 414, y: 900 }], width: 17 },
  { curve: [{ x: 504, y: 804 }, { x: 532, y: 838 }, { x: 552, y: 856 }, { x: 596, y: 898 }], width: 17 },
  { curve: [{ x: 500, y: 804 }, { x: 496, y: 846 }, { x: 510, y: 870 }, { x: 502, y: 922 }], width: 15 },
];

/**
 * Builds the whole tree from the skills. Pure and deterministic: the same
 * content always grows the same tree, and new skills find their own space.
 */
export function buildTree(layers: readonly TreeLayer[], seed = 11): TreeLayout {
  const random = createRandom(seed);
  const total = layers.reduce((sum, layer) => sum + layer.skills.length, 0);
  const sectors = splitCrown(spreadAnchors(total), layers);

  const limbs: Limb[] = [];
  const twigs: Twig[] = [];
  const tufts: Tuft[] = [];
  const leaves: Leaf[] = [];

  layers.forEach((layer, layerIndex) => {
    const anchors = sectors[layerIndex];
    if (anchors.length === 0) return;

    // Lower limbs leave the trunk first; each new layer starts a little higher.
    const origin = lerp(0.42, 0.98, layers.length > 1 ? layerIndex / (layers.length - 1) : 0);
    const start = curvePoint(TRUNK, origin);
    const byDistance = [...anchors].sort((a, b) => distance(a, start) - distance(b, start));
    const tip = byDistance[byDistance.length - 1];
    const limb = limbCurve(start, tip);
    limbs.push({ layer: layerIndex, curve: limb, width: 13 + Math.sqrt(anchors.length) * 6.4, origin });

    byDistance.forEach((anchor, skillIndex) => {
      const isTip = anchor === tip;
      const at = isTip ? 1 : branchPoint(limb, anchor);
      if (!isTip) twigs.push({ layer: layerIndex, curve: twigCurve(limb, at, anchor), width: 9.5, at });

      const birth = isTip ? 0.74 : clamp(at * 0.78 + 0.12, 0, 0.72);
      const tuft: Tuft = {
        layer: layerIndex,
        skill: skillIndex,
        name: layer.skills[skillIndex].name,
        x: anchor.x,
        y: anchor.y,
        radius: 66 + random() * 14,
        birth,
        label: { x: anchor.x, y: anchor.y, width: labelWidth(layer.skills[skillIndex].name), height: LABEL_HEIGHT },
      };
      tufts.push(tuft);
      leaves.push(...tuftLeaves(tuft, tufts.length - 1, 30, random));
    });

    // Loose leaves along the limb close the gaps between the tufts.
    const fillers = 10 + anchors.length * 5;
    for (let index = 0; index < fillers; index += 1) {
      const t = lerp(0.34, 0.98, index / fillers);
      const point = curvePoint(limb, t);
      const direction = curveDirection(limb, t);
      const side = index % 2 === 0 ? 1 : -1;
      const reach = 12 + random() * 54;
      leaves.push({
        tuft: -1,
        layer: layerIndex,
        x: point.x - direction.y * side * reach,
        y: point.y + direction.x * side * reach,
        angle: Math.atan2(direction.y, direction.x) + side * (0.5 + random() * 0.8),
        size: 26 + random() * 16,
        depth: random() < 0.6 ? 0 : 1,
        tone: Math.floor(random() * 3),
        birth: clamp(t * 0.86 + 0.06, 0, 0.86),
        phase: random() * Math.PI * 2,
      });
    }
  });

  separateLabels(tufts);
  leaves.sort((a, b) => a.depth - b.depth);
  return { trunk: TRUNK, roots: ROOTS, limbs, twigs, tufts, leaves };
}

/** Point of the orbit level with the tuft, from where its name is called out. */
export function calloutOf({ x, y }: Point): { side: "left" | "right"; edge: number } {
  const half = Math.sqrt(ORBIT ** 2 - (y - STAGE / 2) ** 2);
  return x < STAGE / 2 ? { side: "left", edge: STAGE / 2 - half } : { side: "right", edge: STAGE / 2 + half };
}

/** Even spread of points inside the crown, leaving room for the trunk. */
function spreadAnchors(count: number): Point[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const points = Array.from({ length: count }, (_, index) => {
    const radius = Math.sqrt((index + 0.5) / count);
    const angle = index * golden + 0.6;
    return { x: Math.cos(angle) * radius * CROWN.rx, y: Math.sin(angle) * radius * CROWN.ry };
  });
  const gap = Math.sqrt((Math.PI * CROWN.rx * CROWN.ry) / Math.max(1, count));

  for (let round = 0; round < 140; round += 1) {
    for (let i = 0; i < count; i += 1) {
      for (let j = i + 1; j < count; j += 1) {
        // Names are wider than tall, so tufts need more room sideways.
        const dx = (points[j].x - points[i].x) * 0.74;
        const dy = points[j].y - points[i].y;
        const length = Math.hypot(dx, dy) || 0.01;
        const overlap = gap * 0.98 - length;
        if (overlap <= 0) continue;
        const push = (overlap / length) * 0.24;
        points[i].x -= dx * push;
        points[i].y -= dy * push;
        points[j].x += dx * push;
        points[j].y += dy * push;
      }
    }
    for (const point of points) {
      // The trunk comes up through the middle of the lower crown.
      const inTrunk = point.y > 96 && Math.abs(point.x) < 128;
      if (inTrunk) {
        point.y -= 10;
        point.x += point.x >= 0 ? 6 : -6;
      }
      const reach = Math.hypot(point.x / CROWN.rx, point.y / CROWN.ry);
      if (reach > 1) {
        point.x /= reach;
        point.y /= reach;
      }
    }
  }
  return points.map((point) => ({ x: CROWN.x + point.x, y: CROWN.y + point.y }));
}

/** Moves the name tags apart, keeping each one as close as possible to its tuft. */
function separateLabels(tufts: Tuft[]) {
  const margin = 7;
  for (let round = 0; round < 240; round += 1) {
    let moved = false;
    for (let i = 0; i < tufts.length; i += 1) {
      for (let j = i + 1; j < tufts.length; j += 1) {
        const a = tufts[i].label;
        const b = tufts[j].label;
        const overlapX = (a.width + b.width) / 2 + margin - Math.abs(a.x - b.x);
        const overlapY = (a.height + b.height) / 2 + margin - Math.abs(a.y - b.y);
        if (overlapX <= 0 || overlapY <= 0) continue;
        moved = true;
        // Tags are short, so sliding them up or down is usually the smaller move.
        if (overlapY < overlapX) {
          const push = (overlapY / 2 + 0.2) * (a.y <= b.y ? 1 : -1);
          a.y -= push;
          b.y += push;
        } else {
          const push = (overlapX / 2 + 0.2) * (a.x <= b.x ? 1 : -1);
          a.x -= push;
          b.x += push;
        }
      }
    }
    if (!moved) return;
  }
}

/**
 * Gives each layer a slice of the crown, sized by how many skills it has:
 * 1st, 3rd, 5th… climb the left side, 2nd, 4th, 6th… climb the right side.
 */
function splitCrown(points: Point[], layers: readonly TreeLayer[]): Point[][] {
  const sorted = [...points].sort((a, b) => angleFromTop(a) - angleFromTop(b));
  const indexes = layers.map((_, index) => index);
  const order = [...indexes.filter((index) => index % 2 === 0), ...indexes.filter((index) => index % 2 === 1).reverse()];
  const sectors: Point[][] = layers.map(() => []);
  let cursor = 0;
  for (const index of order) {
    const size = layers[index].skills.length;
    sectors[index] = sorted.slice(cursor, cursor + size);
    cursor += size;
  }
  return sectors;
}

/** Negative on the left, zero straight up, positive on the right. */
const angleFromTop = (point: Point) => Math.atan2(point.x - PIVOT.x, PIVOT.y - point.y);

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function limbCurve(start: Point, tip: Point): Curve {
  const length = distance(start, tip);
  const straight = unit({ x: tip.x - start.x, y: tip.y - start.y });
  const leaving = blend({ x: 0, y: -1 }, straight, 0.58);
  const arriving = blend(straight, { x: 0, y: -1 }, 0.16);
  return [
    start,
    { x: start.x + leaving.x * length * 0.4, y: start.y + leaving.y * length * 0.4 },
    { x: tip.x - arriving.x * length * 0.34, y: tip.y - arriving.y * length * 0.34 },
    tip,
  ];
}

/** Best place on the limb for a branch: close to the tuft and growing forward. */
function branchPoint(limb: Curve, target: Point): number {
  let best = 0.3;
  let bestCost = Infinity;
  for (let t = 0.14; t <= 0.86; t += 0.02) {
    const point = curvePoint(limb, t);
    const heading = curveDirection(limb, t);
    const toTarget = unit({ x: target.x - point.x, y: target.y - point.y });
    const forward = heading.x * toTarget.x + heading.y * toTarget.y;
    const cost = distance(point, target) * (forward > 0.45 ? 1 : 1 + (0.45 - forward) * 1.8);
    if (cost < bestCost) {
      bestCost = cost;
      best = t;
    }
  }
  return best;
}

function twigCurve(limb: Curve, at: number, target: Point): Curve {
  const start = curvePoint(limb, at);
  const heading = curveDirection(limb, at);
  const length = distance(start, target);
  const straight = unit({ x: target.x - start.x, y: target.y - start.y });
  const arriving = blend(straight, { x: 0, y: -1 }, 0.22);
  return [
    start,
    { x: start.x + heading.x * length * 0.36, y: start.y + heading.y * length * 0.36 },
    { x: target.x - arriving.x * length * 0.32, y: target.y - arriving.y * length * 0.32 },
    target,
  ];
}

function tuftLeaves(tuft: Tuft, index: number, count: number, random: () => number): Leaf[] {
  const outward = Math.atan2(tuft.y - (CROWN.y + 150), tuft.x - CROWN.x);
  return Array.from({ length: count }, (_, leaf) => {
    const spin = leaf * 2.39996 + random() * 0.5;
    const reach = Math.sqrt((leaf + 0.4) / count) * tuft.radius;
    const x = tuft.x + Math.cos(spin) * reach;
    const y = tuft.y + Math.sin(spin) * reach * 0.86;
    // Leaves open from the center of the tuft and lean towards the light.
    const open = Math.atan2(y - tuft.y - 16, x - tuft.x);
    const angle = Math.atan2(
      Math.sin(open) * 0.72 + Math.sin(outward) * 0.42 - 0.12,
      Math.cos(open) * 0.72 + Math.cos(outward) * 0.42,
    );
    const depth = leaf % 3 === 0 ? 0 : leaf % 3 === 1 ? 1 : 2;
    return {
      tuft: index,
      layer: tuft.layer,
      x,
      y,
      angle: angle + (random() - 0.5) * 0.7,
      size: 34 + random() * 20 - (depth === 2 ? 4 : 0),
      depth,
      tone: Math.floor(random() * 3),
      birth: clamp(tuft.birth + (reach / tuft.radius) * 0.16 + random() * 0.05, 0, 0.94),
      phase: random() * Math.PI * 2,
    };
  });
}
