import { drawLooseLeaf, drawTree, traceLeaf, type LooseLeaf } from "@/lib/tree/draw";
import { GROUND, STAGE } from "@/lib/tree/layout";
import { clamp, lerp, progressBetween, smoothstep } from "@/lib/tree/math";
import type { SkillFilter } from "./growth-context";
import { skillTree, tuftGroups } from "./skill-tree";

/** Units drawn around the ring box, so wind and crown never hit the canvas edge. */
export const OVERSCAN = 80;

const WIDE = "(min-width: 64rem)";
/** Screens with the stage beside the text. Same condition as the `side` variant in globals.css. */
const SIDE = `${WIDE}, (min-width: 35rem) and (max-height: 30rem)`;

/**
 * Where the reading area is, as shares of the viewport height: where a step
 * starts to grow (`enter`), where its middle completes it (`settle`), the line
 * that tells which step is being read, and where the end of "Sobre mim" is
 * while the portrait turns into the seed. `snap` is how fast a name opens.
 */
const READING = {
  wide: { enter: 0.78, settle: 0.44, line: 0.56, seed: [0.86, 0.38], snap: 6 },
  // Phones and tablets: the text is read as it comes in, below or beside the stage.
  narrow: { enter: 0.95, settle: 0.72, line: 0.76, seed: [0.92, 0.6], snap: 10 },
} as const;

/** On phones and tablets each skill opens when its own row crosses this line. */
const ROW_LINE = 0.9;
/** How far the pointer and a finger push the leaves, in stage units. */
const REACH = { pointer: 150, finger: 260 };

const MAX_LOOSE_LEAVES = 16;

/** Tufts of each layer, in the order their skills are listed. */
const tuftsByLayer = skillTree.limbs.map((limb) =>
  skillTree.tufts
    .map((tuft, index) => ({ index, layer: tuft.layer, skill: tuft.skill, birth: tuft.birth }))
    .filter((tuft) => tuft.layer === limb.layer)
    .sort((a, b) => a.skill - b.skill),
);

type Stage = {
  element: HTMLElement;
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  /** Docked mode only: the panel the text slides under and the frame that scales the ring. */
  dock: HTMLElement | null;
  panel: HTMLElement | null;
  frame: HTMLElement | null;
  /** Parts that lean with the pointer. */
  orbit: (HTMLElement | SVGElement)[];
  photo: HTMLElement | null;
  portrait: HTMLElement | null;
  disc: HTMLElement | null;
  cutout: HTMLElement | null;
  arcs: SVGPathElement[];
  soil: SVGElement | null;
  factNodes: Element[];
  labels: HTMLElement[];
  visible: boolean;
  /** Width of the ring box, in pixels. */
  size: number;
  density: number;
};

type Step = {
  top: number;
  height: number;
  fill: HTMLElement | null;
  /** How the limb grows along the page, from the first point to the last. */
  path: GrowthPoint[];
  /** Skills listed in the step and the growth at which each one appears. */
  sprouts: Sprout[];
};

type Sprout = { leaf: SVGElement | null; text: HTMLElement | null; at: number };

type GrowthPoint = { scroll: number; growth: number };

function growthAt(path: GrowthPoint[], scroll: number): number {
  const next = path.findIndex((point) => point.scroll > scroll);
  if (next === 0) return 0;
  if (next < 0) return path[path.length - 1].growth;
  const from = path[next - 1];
  const to = path[next];
  return lerp(from.growth, to.growth, (scroll - from.scroll) / (to.scroll - from.scroll));
}

const written = new WeakMap<Element, Record<string, string>>();

/** Sets an inline style only when the value changed, to spare the style engine. */
function write(element: HTMLElement | SVGElement, property: string, value: string) {
  let last = written.get(element);
  if (!last) written.set(element, (last = {}));
  if (last[property] === value) return;
  last[property] = value;
  element.style.setProperty(property, value);
}

/**
 * Turns the scroll position into the story told by the stage: the portrait
 * becomes a seed, the seed becomes a tree and each skill layer grows a limb.
 *
 * Runs outside React: it writes to the canvas, a few styles and data
 * attributes, and only keeps a frame loop while there is something to move.
 */
export class GrowthEngine {
  private readonly leafPath = new Path2D();
  private readonly reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  private readonly wide = window.matchMedia(WIDE);
  private readonly side = window.matchMedia(SIDE);
  private readonly finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  private readonly cleanups: (() => void)[] = [];

  private stage: Stage | null = null;
  private steps: Step[] = [];
  private facts: number[] = [];
  private aboutTop = 0;
  private aboutEnd = 0;
  /** Docked ring: distance from the top of the screen, and its size in the first screen and in "Sobre mim". */
  private dockTop = 0;
  private heroScale = 1;
  private compactScale = 1;

  private frame = 0;
  private lastTime = 0;
  private skipped = false;
  private fresh = true;
  /** Average time between frames, in seconds. */
  private pace = 0.016;
  /** Share of the leaves kept; drops little by little while the device lags. */
  private quality = 1;

  private filter: SkillFilter = "todas";
  private highlight: string | null = null;

  // Values on screen; they chase the targets below.
  private seed = 0;
  private trunk = 0;
  private ring = 0;
  private dock = 1;
  /** Whether the canvas has anything on it. */
  private drawn = false;
  private readonly limbs = new Float32Array(skillTree.limbs.length);
  private readonly emphasis = new Float32Array(skillTree.tufts.length).fill(1);
  private readonly target = {
    seed: 0,
    trunk: 0,
    /** Part of the ring filled before the tree, and the part the limbs fill. */
    ring: 0,
    ringGrowth: 0,
    dock: 1,
    limbs: new Float32Array(skillTree.limbs.length),
    emphasis: new Float32Array(skillTree.tufts.length).fill(1),
  };
  /** Layer being shown; -1 before the first one, `limbs.length` when the tree is complete. */
  private active = -1;

  // Read when they change, so a frame never forces a layout after writing styles.
  private scroll = 0;
  private height = 0;
  private lastScroll = 0;
  private velocity = 0;
  private wind = 0;
  private windSpeed = 0;
  private gust = 0;

  private readonly pointer = { x: 0, y: 0, reach: REACH.pointer, force: 0, targetForce: 0, tiltX: 0, tiltY: 0, targetTiltX: 0, targetTiltY: 0 };
  private readonly loose: LooseLeaf[] = [];
  private looseClock = 0;

  constructor(private readonly root: HTMLElement) {
    traceLeaf(this.leafPath);
  }

  start() {
    const element = this.root.querySelector<HTMLElement>("[data-stage]");
    const canvas = element?.querySelector("canvas");
    const context = canvas?.getContext("2d");
    if (!element || !canvas || !context) return;
    const stage: Stage = {
      element,
      canvas,
      context,
      dock: this.root.querySelector<HTMLElement>("[data-dock]"),
      panel: this.root.querySelector<HTMLElement>("[data-dock-panel]"),
      frame: this.root.querySelector<HTMLElement>("[data-dock-frame]"),
      orbit: Array.from(element.querySelectorAll<SVGElement>(".ring-orbit, .ring-signal")),
      photo: element.querySelector<HTMLElement>(".portrait-photo"),
      portrait: element.querySelector<HTMLElement>("[data-portrait]"),
      disc: element.querySelector<HTMLElement>("[data-portrait-disc]"),
      cutout: element.querySelector<HTMLElement>("[data-portrait-photo]"),
      arcs: Array.from(element.querySelectorAll<SVGPathElement>("[data-ring-arc]")),
      soil: element.querySelector<SVGElement>("[data-soil]"),
      factNodes: Array.from(element.querySelectorAll("[data-fact-node]")),
      labels: Array.from(element.querySelectorAll<HTMLElement>("[data-tree-label]")),
      visible: false,
      size: 0,
      density: 1,
    };
    this.stage = stage;

    const visibility = new IntersectionObserver((entries) => {
      stage.visible = entries[entries.length - 1].isIntersecting;
      this.wake();
    });
    const sizes = new ResizeObserver(() => {
      this.measure();
      this.wake();
    });
    visibility.observe(element);
    sizes.observe(this.root);
    sizes.observe(canvas);
    this.cleanups.push(() => visibility.disconnect(), () => sizes.disconnect());

    this.listen(window, "scroll", this.onScroll, { passive: true });
    this.listen(window, "resize", this.onResize);
    this.listen(window, "pointermove", this.onPointerMove, { passive: true });
    this.listen(document.documentElement, "pointerleave", this.release);
    // Touches keep coming while the page scrolls under the finger; pointer events do not.
    this.listen(window, "touchstart", this.onTouch, { passive: true });
    this.listen(window, "touchmove", this.onTouch, { passive: true });
    this.listen(window, "touchend", this.release, { passive: true });
    this.listen(window, "touchcancel", this.release, { passive: true });
    for (const query of [this.reduced, this.wide, this.side]) this.listen(query, "change", this.onResize);

    this.measure();
    this.wake();
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    for (const cleanup of this.cleanups.splice(0)) cleanup();
  }

  setFilter(filter: SkillFilter) {
    this.filter = filter;
    this.wake();
  }

  setHighlight(skill: string | null) {
    this.highlight = skill;
    this.wake();
  }

  private listen(target: EventTarget, type: string, handler: (event: never) => void, options?: AddEventListenerOptions) {
    target.addEventListener(type, handler as EventListener, options);
    this.cleanups.push(() => target.removeEventListener(type, handler as EventListener, options));
  }

  private readonly onScroll = () => {
    this.scroll = window.scrollY;
    this.wake();
  };

  private readonly onResize = () => {
    this.fresh = true;
    this.quality = 1;
    this.measure();
    this.wake();
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    if (!this.finePointer.matches) return;
    this.push(event.clientX, event.clientY, REACH.pointer);
    this.pointer.targetTiltX = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
    this.pointer.targetTiltY = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
  };

  private readonly onTouch = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) this.push(touch.clientX, touch.clientY, REACH.finger);
  };

  /** The pointer, or a finger, pushes the leaves around it. */
  private push(x: number, y: number, reach: number) {
    const { stage, pointer } = this;
    if (!stage?.visible || this.reduced.matches) return;
    const box = stage.element.getBoundingClientRect();
    pointer.x = ((x - box.left) / box.width) * STAGE;
    pointer.y = ((y - box.top) / box.height) * STAGE;
    pointer.reach = reach;
    const near = Math.hypot(pointer.x - STAGE / 2, pointer.y - STAGE / 2) < STAGE * 0.62;
    pointer.targetForce = near ? 1 : 0;
    this.wake();
  }

  private readonly release = () => {
    this.pointer.targetForce = 0;
    this.pointer.targetTiltX = 0;
    this.pointer.targetTiltY = 0;
    this.wake();
  };

  private readonly wake = () => {
    if (this.frame) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  };

  /** Reads the page once per layout change, never while scrolling. */
  private measure() {
    const { stage } = this;
    if (!stage) return;
    const offset = window.scrollY;
    this.scroll = offset;
    this.height = window.innerHeight;
    const top = (element: Element) => element.getBoundingClientRect().top + offset;

    const about = this.root.querySelector("[data-growth='about']")?.getBoundingClientRect();
    this.aboutTop = about ? about.top + offset : 0;
    this.aboutEnd = about ? about.bottom + offset : 0;
    this.facts = Array.from(this.root.querySelectorAll("[data-growth='fact']"), top);
    this.steps = Array.from(this.root.querySelectorAll<HTMLElement>("[data-growth='step']"), (element, layer) =>
      this.measureStep(element, layer, top),
    );

    if (stage.dock) {
      const style = getComputedStyle(stage.dock);
      this.dockTop = parseFloat(style.paddingTop) || 0;
      this.heroScale = Number(style.getPropertyValue("--stage-hero")) || 1;
      this.compactScale = Number(style.getPropertyValue("--stage-compact")) || 1;
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.round(stage.canvas.clientWidth * ratio);
    if (size > 0 && stage.canvas.width !== size) {
      stage.canvas.width = size;
      stage.canvas.height = size;
    }
    stage.size = stage.element.clientWidth;
    // Small stages keep the same silhouette with fewer, still visible leaves.
    stage.density = clamp(stage.canvas.clientWidth / 430, 0.55, 1);
  }

  private measureStep(element: HTMLElement, layer: number, top: (element: Element) => number): Step {
    const { height } = this;
    const { enter, settle } = this.reading;
    const stepTop = top(element);
    const rows = Array.from(element.querySelectorAll<HTMLElement>("[data-sprout]"));
    const sprout = (row: HTMLElement, at: number): Sprout => ({
      leaf: row.querySelector<SVGElement>("[data-sprout-leaf]"),
      text: row.querySelector<HTMLElement>("[data-sprout-text]"),
      at,
    });
    const tufts = tuftsByLayer[layer] ?? [];
    const path: GrowthPoint[] = [{ scroll: stepTop - height * enter, growth: 0 }];
    let sprouts: Step["sprouts"];

    if (this.wide.matches || rows.length === 0) {
      // With room to see the whole step, the limb grows with it.
      sprouts = rows.map((row) => sprout(row, Number(row.dataset.sprout)));
      path.push({ scroll: stepTop + element.offsetHeight / 2 - height * settle, growth: 1 });
    } else {
      // A long list never fits a small screen: each row opens its own tuft.
      sprouts = [];
      for (const [index, row] of rows.entries()) {
        const last = path[path.length - 1];
        const at = Math.max(last.growth + 0.03, tufts[index]?.birth ?? 0);
        sprouts.push(sprout(row, at));
        path.push({ scroll: Math.max(last.scroll + 12, top(row) - height * ROW_LINE), growth: at });
      }
      path.push({ scroll: path[path.length - 1].scroll + height * 0.12, growth: 1 });
    }
    return { top: stepTop, height: element.offsetHeight, fill: element.querySelector<HTMLElement>("[data-step-fill]"), path, sprouts };
  }

  private get reading() {
    return this.wide.matches ? READING.wide : READING.narrow;
  }

  private readonly tick = (now: number) => {
    this.frame = 0;
    const elapsed = clamp((now - this.lastTime) / 1000, 0.001, 0.05);
    this.lastTime = now;

    const { stage } = this;
    if (!stage?.visible) return;

    this.aim(stage);
    const moving = this.advance(elapsed);
    const growing = this.trunk > 0.001 && !this.reduced.matches;
    this.pace += (elapsed - this.pace) * 0.1;
    if (growing && this.pace > 0.023) this.quality = Math.max(0.6, this.quality - 0.012);

    // At rest the breeze runs at half the frame rate.
    this.skipped = !moving && growing && !this.skipped;
    if (!this.skipped) this.paint(stage, now / 1000);
    if (moving || growing) this.frame = requestAnimationFrame(this.tick);
  };

  /** Where everything should be at the current scroll position. */
  private aim(stage: Stage) {
    const { target, height, scroll, reading } = this;
    const layers = this.limbs.length;

    const seedStart = this.aboutEnd - height * reading.seed[0];
    const seedEnd = this.aboutEnd - height * reading.seed[1];
    target.seed = progressBetween(scroll, seedStart, seedEnd);

    const sprout = this.steps[0]?.path[0].scroll ?? seedEnd;
    const trunkStart = seedEnd - height * 0.02;
    target.trunk = progressBetween(scroll, trunkStart, Math.max(sprout, trunkStart + height * 0.16));

    this.active = -1;
    this.steps.forEach((step, index) => {
      if (scroll + height * reading.line >= step.top) this.active = index;
      if (index < layers) target.limbs[index] = growthAt(step.path, scroll);
    });

    // The ring closes exactly when the tree is complete.
    const reached = progressBetween(scroll, 0, Math.max(1, seedStart));
    target.ring = 0.05 + reached * 0.2 + target.seed * 0.05;
    target.ringGrowth = 0.7;

    // The docked ring gets smaller as "Sobre mim" reaches it and opens again for the tree.
    const meeting = this.aboutTop - this.dockTop - stage.size * this.compactScale;
    const shrink = progressBetween(scroll, 0, Math.max(1, meeting));

    // Less motion: the portrait gives place to the finished tree, with no steps in between.
    const less = this.reduced.matches;
    if (less) {
      target.seed = target.seed >= 0.5 ? 1 : 0;
      target.trunk = target.seed;
      target.limbs.fill(1);
      target.ring = 1;
      target.ringGrowth = 0;
    }
    const compact = less ? Math.round(shrink) : smoothstep(shrink);
    target.dock = lerp(lerp(this.heroScale, this.compactScale, compact), 1, smoothstep(target.seed));

    skillTree.tufts.forEach((tuft, index) => {
      let value = 1;
      if (this.highlight) value = tuft.name === this.highlight ? 1 : 0.24;
      else if (this.active >= layers) value = this.matchesFilter(index) ? 1 : 0.06;
      else if (this.active >= 0) value = tuft.layer === this.active ? 1 : 0.4;
      target.emphasis[index] = value;
    });
  }

  private matchesFilter(tuft: number) {
    return this.filter === "todas" || tuftGroups[tuft] === this.filter;
  }

  /** Moves every value towards its target. Returns whether anything still moves. */
  private advance(elapsed: number): boolean {
    const { target, pointer } = this;
    const instant = this.fresh || this.reduced.matches;
    const follow = (seconds: number) => (instant ? 1 : 1 - Math.exp(-elapsed / seconds));
    let distance = 0;
    const chase = (value: number, goal: number, amount: number) => {
      const next = Math.abs(goal - value) < 0.0008 ? goal : value + (goal - value) * amount;
      distance = Math.max(distance, Math.abs(goal - next));
      return next;
    };

    const speed = this.fresh ? 0 : (this.scroll - this.lastScroll) / elapsed;
    this.lastScroll = this.scroll;
    this.velocity += (speed - this.velocity) * (1 - Math.exp(-elapsed / 0.09));

    const quick = follow(0.1);
    const slow = follow(0.17);
    // In order, each one released by the value just reached by the previous: nothing
    // sprouts before the seed lands, and limbs wait for the trunk. A page opened
    // halfway through lands on the right picture in a single step.
    this.seed = chase(this.seed, target.seed, quick);
    this.dock = chase(this.dock, target.dock, quick);
    this.trunk = chase(this.trunk, this.seed < 0.94 ? 0 : target.trunk, slow);
    const ready = this.reduced.matches ? 1 : smoothstep((this.trunk - 0.45) / 0.4);
    let grown = 0;
    for (let index = 0; index < this.limbs.length; index += 1) {
      const goal = target.limbs[index] * ready;
      grown += goal / this.limbs.length;
      this.limbs[index] = chase(this.limbs[index], goal, slow);
    }
    this.ring = chase(this.ring, target.ring + grown * target.ringGrowth, slow);
    for (let index = 0; index < this.emphasis.length; index += 1) {
      this.emphasis[index] = chase(this.emphasis[index], target.emphasis[index], slow);
    }
    pointer.force = chase(pointer.force, pointer.targetForce, slow);
    pointer.tiltX = chase(pointer.tiltX, pointer.targetTiltX, quick);
    pointer.tiltY = chase(pointer.tiltY, pointer.targetTiltY, quick);
    this.fresh = false;

    if (this.reduced.matches) return false;

    // Scrolling pushes the crown; the spring lets it swing back.
    const push = clamp(this.velocity / 2400, -1, 1);
    this.windSpeed += (push * 15 - this.wind * 26 - this.windSpeed * 3.2) * elapsed;
    this.wind += this.windSpeed * elapsed;
    const strength = Math.abs(push);
    this.gust += (strength - this.gust) * (1 - Math.exp(-elapsed / (strength > this.gust ? 0.12 : 0.9)));
    this.blowLeaves(elapsed);

    return distance > 0 || Math.abs(this.velocity) > 4 || Math.abs(this.wind) > 0.004 || this.gust > 0.02 || this.loose.length > 0;
  }

  /** Fast scrolling shakes a few leaves off the open tufts. */
  private blowLeaves(elapsed: number) {
    this.looseClock += elapsed * this.gust * 26;
    while (this.looseClock > 1) {
      this.looseClock -= 1;
      if (this.loose.length >= MAX_LOOSE_LEAVES) break;
      const tuft = skillTree.tufts[Math.floor(Math.random() * skillTree.tufts.length)];
      if (this.limbs[tuft.layer] < 0.9) continue;
      const side = this.wind >= 0 ? 1 : -1;
      this.loose.push({
        x: tuft.x + (Math.random() - 0.5) * 90,
        y: tuft.y + (Math.random() - 0.5) * 80,
        speedX: side * (90 + Math.random() * 150),
        speedY: -50 + Math.random() * 60,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 5,
        size: 26 + Math.random() * 16,
        tone: Math.floor(Math.random() * 3),
        life: 0,
      });
    }
    for (let index = this.loose.length - 1; index >= 0; index -= 1) {
      const leaf = this.loose[index];
      leaf.life += elapsed;
      leaf.speedY = Math.min(150, leaf.speedY + 130 * elapsed);
      leaf.speedX *= 1 - 0.5 * elapsed;
      leaf.x += (leaf.speedX + Math.sin(leaf.life * 3.4 + leaf.size) * 46) * elapsed;
      leaf.y += leaf.speedY * elapsed;
      leaf.angle += leaf.spin * elapsed;
      if (leaf.y > GROUND || leaf.x < -OVERSCAN || leaf.x > STAGE + OVERSCAN) this.loose.splice(index, 1);
    }
  }

  private paint(stage: Stage, time: number) {
    this.paintDock(stage);
    this.paintPortrait(stage);
    this.paintRing(stage);
    this.paintSteps();
    this.paintLabels(stage);

    const { context, canvas } = stage;
    const scale = canvas.width / (STAGE + OVERSCAN * 2);
    const planted = this.trunk > 0.001 || this.seed >= 0.98;
    write(canvas, "visibility", planted ? "visible" : "hidden");
    if (planted || this.drawn) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
    this.drawn = planted;
    if (!planted) return;
    context.setTransform(scale, 0, 0, scale, OVERSCAN * scale, OVERSCAN * scale);

    const still = this.reduced.matches;
    drawTree(
      context,
      skillTree,
      {
        time: still ? 0 : time,
        trunk: this.trunk,
        limbs: this.limbs,
        emphasis: this.emphasis,
        wind: still ? 0 : this.wind,
        gust: still ? 0 : this.gust,
        active: this.active < this.limbs.length ? this.active : -1,
        pointer: this.pointer,
        density: stage.density * this.quality,
        // Thinner than a pixel on small stages.
        veins: stage.size > 420,
      },
      this.leafPath,
    );
    const view = { scale, left: OVERSCAN * scale, top: OVERSCAN * scale };
    for (const leaf of this.loose) drawLooseLeaf(context, view, leaf, this.leafPath);
    context.globalAlpha = 1;
  }

  /** Beside the text there is no panel, and the ring keeps its size. */
  private paintDock({ panel, frame, size }: Stage) {
    const docked = !this.side.matches;
    if (frame) write(frame, "transform", docked ? `scale(${this.dock.toFixed(4)})` : "none");
    if (panel) write(panel, "transform", docked ? `translate3d(0, ${((this.dock - 1) * size).toFixed(2)}px, 0)` : "none");
    this.root.toggleAttribute("data-scrolled", this.scroll > 4);
  }

  /** The portrait shrinks into the seed that is planted on the ground line. */
  private paintPortrait({ orbit, photo, portrait, disc, cutout, size }: Stage) {
    const { tiltX, tiltY } = this.pointer;
    for (const part of orbit) write(part, "translate", `${(tiltX * 0.7).toFixed(2)}% ${(tiltY * 0.7).toFixed(2)}%`);
    if (photo) write(photo, "translate", `${(tiltX * -0.8).toFixed(2)}% ${(Math.max(0, tiltY) * 0.8).toFixed(2)}%`);
    if (!portrait) return;
    const shrink = smoothstep(this.seed);
    const drop = shrink * shrink * (GROUND - 14 - STAGE / 2);
    write(portrait, "transform", `translate3d(0, ${((drop / STAGE) * size).toFixed(2)}px, 0) scale(${lerp(1, 0.034, shrink).toFixed(4)})`);
    write(portrait, "visibility", this.trunk > 0.3 ? "hidden" : "visible");
    if (disc) write(disc, "--seed", smoothstep((this.seed - 0.42) / 0.4).toFixed(3));
    if (cutout) write(cutout, "opacity", (1 - smoothstep((this.seed - 0.5) / 0.32)).toFixed(3));
  }

  private paintRing({ arcs, soil, factNodes }: Stage) {
    for (const arc of arcs) write(arc, "stroke-dashoffset", (1 - this.ring).toFixed(3));
    if (soil) {
      const planted = smoothstep((this.seed - 0.35) / 0.6);
      write(soil, "opacity", planted.toFixed(3));
      write(soil, "transform", `scaleX(${lerp(0.4, 1, planted).toFixed(3)})`);
    }
    const line = this.scroll + this.height * 0.86;
    factNodes.forEach((node, index) => {
      node.toggleAttribute("data-on", (this.facts[index] ?? Infinity) < line);
      node.toggleAttribute("data-gone", this.seed > 0.4);
    });
  }

  /** The text of each step follows its limb. On small screens, the line follows the row being opened. */
  private paintSteps() {
    const { snap } = this.reading;
    const byRow = !this.wide.matches && !this.reduced.matches;
    const tip = this.scroll + this.height * ROW_LINE;
    this.steps.forEach(({ top, height, fill, sprouts }, index) => {
      const growth = this.limbs[index] ?? 1;
      const filled = byRow ? clamp((tip - top) / height) : growth;
      if (fill) write(fill, "transform", `scaleY(${filled.toFixed(4)})`);
      for (const sprout of sprouts) this.paintSprout(sprout, clamp((growth - sprout.at) * snap));
    });
  }

  /** The leaf turns open on the stem and the text comes out of it. */
  private paintSprout({ leaf, text }: Sprout, open: number) {
    const closed = 1 - open;
    if (leaf) {
      write(leaf, "scale", closed ? open.toFixed(2) : "none");
      write(leaf, "rotate", closed ? `${Math.round(closed * -70)}deg` : "none");
    }
    if (text) {
      write(text, "opacity", open.toFixed(2));
      write(text, "translate", closed ? `${(closed * (this.wide.matches ? -1 : 0.75)).toFixed(2)}rem` : "none");
    }
  }

  /** All the names of the layer being read, or only the last one opened when the stage is small. */
  private paintLabels({ labels }: Stage) {
    const complete = this.active >= this.limbs.length;
    const wide = this.wide.matches;
    const latest = wide ? -1 : this.latestTuft();
    labels.forEach((label, index) => {
      const tuft = skillTree.tufts[index];
      let shown: boolean;
      if (this.highlight === tuft.name) shown = true;
      else if (!wide) shown = !this.highlight && index === latest;
      else shown = complete ? this.matchesFilter(index) : tuft.layer === this.active;
      label.toggleAttribute("data-on", shown && this.limbs[tuft.layer] > tuft.birth + (index === latest ? 0 : 0.08));
    });
  }

  /** Last skill opened in the layer being read, or -1. */
  private latestTuft(): number {
    const opened = this.steps[this.active]?.sprouts.filter(({ at }) => this.limbs[this.active] > at + 0.02).length ?? 0;
    return opened > 0 ? tuftsByLayer[this.active][opened - 1].index : -1;
  }
}
