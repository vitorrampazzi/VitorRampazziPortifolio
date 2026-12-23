import { drawLooseLeaf, drawTree, traceLeaf, type LooseLeaf } from "@/lib/tree/draw";
import { GROUND, STAGE } from "@/lib/tree/layout";
import { clamp, lerp, progressBetween, smoothstep } from "@/lib/tree/math";
import type { SkillFilter } from "./growth-context";
import { skillTree, tuftGroups } from "./skill-tree";

/** Units drawn around the ring box, so wind and crown never hit the canvas edge. */
export const OVERSCAN = 80;

/** Where the reading area is, as shares of the viewport height. */
const READING = {
  // Tree beside the text.
  wide: { enter: 0.78, settle: 0.44, line: 0.56 },
  // Tree pinned above the text.
  narrow: { enter: 0.95, settle: 0.72, line: 0.76 },
};

const MAX_LOOSE_LEAVES = 16;

type Stage = {
  element: HTMLElement;
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  portrait: HTMLElement | null;
  photo: HTMLElement | null;
  arcs: SVGPathElement[];
  soil: SVGElement | null;
  factNodes: Element[];
  labels: HTMLElement[];
  /** The pinned stage carries the portrait; the narrow one only grows the tree. */
  pinned: boolean;
  visible: boolean;
  /** Width of the ring box, in pixels. */
  size: number;
  density: number;
};

type Step = {
  top: number;
  height: number;
  fill: HTMLElement | null;
  /** Skills listed in the step and the growth at which each one appears. */
  sprouts: { element: HTMLElement; at: number }[];
};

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
  private readonly wide = window.matchMedia("(min-width: 64rem)");
  private readonly finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  private readonly cleanups: (() => void)[] = [];

  private stages: Stage[] = [];
  private steps: Step[] = [];
  private facts: number[] = [];
  private aboutEnd = 0;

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
  private readonly limbs = new Float32Array(skillTree.limbs.length);
  private readonly emphasis = new Float32Array(skillTree.tufts.length).fill(1);
  private readonly target = {
    seed: 0,
    trunk: 0,
    /** Part of the ring filled before the tree, and the part the limbs fill. */
    ring: 0,
    ringGrowth: 0,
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

  private readonly pointer = { x: 0, y: 0, force: 0, targetForce: 0, tiltX: 0, tiltY: 0, targetTiltX: 0, targetTiltY: 0 };
  private readonly loose: LooseLeaf[] = [];
  private looseClock = 0;

  constructor(private readonly root: HTMLElement) {
    traceLeaf(this.leafPath);
  }

  start() {
    this.stages = Array.from(this.root.querySelectorAll<HTMLElement>("[data-stage]")).flatMap((element) => {
      const canvas = element.querySelector("canvas");
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return [];
      return {
        element,
        canvas,
        context,
        portrait: element.querySelector<HTMLElement>("[data-portrait]"),
        photo: element.querySelector<HTMLElement>("[data-portrait-photo]"),
        arcs: Array.from(element.querySelectorAll<SVGPathElement>("[data-ring-arc]")),
        soil: element.querySelector<SVGElement>("[data-soil]"),
        factNodes: Array.from(element.querySelectorAll("[data-fact-node]")),
        labels: Array.from(element.querySelectorAll<HTMLElement>("[data-tree-label]")),
        pinned: element.dataset.stage === "pinned",
        visible: false,
        size: 0,
        density: 1,
      };
    });

    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const stage = this.stages.find((item) => item.element === entry.target);
        if (stage) stage.visible = entry.isIntersecting;
      }
      this.wake();
    });
    const sizes = new ResizeObserver(() => {
      this.measure();
      this.wake();
    });
    sizes.observe(this.root);
    for (const stage of this.stages) {
      visibility.observe(stage.element);
      sizes.observe(stage.canvas);
    }
    this.cleanups.push(() => visibility.disconnect(), () => sizes.disconnect());

    this.listen(window, "scroll", this.onScroll, { passive: true });
    this.listen(window, "resize", this.onResize);
    this.listen(window, "pointermove", this.onPointerMove, { passive: true });
    this.listen(document.documentElement, "pointerleave", this.onPointerLeave);
    for (const query of [this.reduced, this.wide]) this.listen(query, "change", this.onResize);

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
    if (!this.finePointer.matches || this.reduced.matches) return;
    const stage = this.currentStage();
    if (!stage?.visible) return;
    const box = stage.element.getBoundingClientRect();
    this.pointer.x = ((event.clientX - box.left) / box.width) * STAGE;
    this.pointer.y = ((event.clientY - box.top) / box.height) * STAGE;
    const near = Math.hypot(this.pointer.x - STAGE / 2, this.pointer.y - STAGE / 2) < STAGE * 0.62;
    this.pointer.targetForce = near ? 1 : 0;
    this.pointer.targetTiltX = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
    this.pointer.targetTiltY = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
    this.wake();
  };

  private readonly onPointerLeave = () => {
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

  private currentStage(): Stage | undefined {
    return this.stages.find((stage) => stage.pinned === this.wide.matches);
  }

  /** Reads the page once per layout change, never while scrolling. */
  private measure() {
    const offset = window.scrollY;
    this.scroll = offset;
    this.height = window.innerHeight;
    const top = (element: Element) => element.getBoundingClientRect().top + offset;

    const about = this.root.querySelector("[data-growth='about']");
    this.aboutEnd = about ? about.getBoundingClientRect().bottom + offset : 0;
    this.facts = Array.from(this.root.querySelectorAll("[data-growth='fact']"), top);
    this.steps = Array.from(this.root.querySelectorAll<HTMLElement>("[data-growth='step']"), (element) => ({
      top: top(element),
      height: element.offsetHeight,
      fill: element.querySelector<HTMLElement>("[data-step-fill]"),
      sprouts: Array.from(element.querySelectorAll<HTMLElement>("[data-sprout]"), (sprout) => ({
        element: sprout,
        at: Number(sprout.dataset.sprout),
      })),
    }));

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    for (const stage of this.stages) {
      const size = Math.round(stage.canvas.clientWidth * ratio);
      if (size > 0 && stage.canvas.width !== size) {
        stage.canvas.width = size;
        stage.canvas.height = size;
      }
      stage.size = stage.element.clientWidth;
      // Small stages keep the same silhouette with fewer, still visible leaves.
      stage.density = clamp(stage.canvas.clientWidth / 430, 0.55, 1);
    }
  }

  private readonly tick = (now: number) => {
    this.frame = 0;
    const elapsed = clamp((now - this.lastTime) / 1000, 0.001, 0.05);
    this.lastTime = now;

    const stage = this.currentStage();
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
    const { target, height, scroll } = this;
    const reading = stage.pinned ? READING.wide : READING.narrow;
    const layers = this.limbs.length;

    const seedStart = this.aboutEnd - height * 0.86;
    const seedEnd = this.aboutEnd - height * 0.38;
    target.seed = stage.pinned ? progressBetween(scroll, seedStart, seedEnd) : 1;

    const first = this.steps[0];
    const sprout = first ? first.top - height * reading.enter : seedEnd;
    const trunkStart = stage.pinned ? seedEnd - height * 0.02 : sprout - height * 0.3;
    target.trunk = progressBetween(scroll, trunkStart, Math.max(sprout, trunkStart + height * 0.16));

    this.active = -1;
    this.steps.forEach((step, index) => {
      const start = step.top - height * reading.enter;
      const growth = progressBetween(scroll, start, step.top + step.height / 2 - height * reading.settle);
      if (scroll + height * reading.line >= step.top) this.active = index;
      if (index < layers) target.limbs[index] = growth;
    });

    // The ring closes exactly when the tree is complete.
    const reached = progressBetween(scroll, 0, Math.max(1, seedStart));
    target.ring = stage.pinned ? 0.05 + reached * 0.2 + target.seed * 0.05 : 0.05;
    target.ringGrowth = stage.pinned ? 0.7 : 0.95;

    // Less motion: the portrait gives place to the finished tree, with no steps in between.
    if (this.reduced.matches) {
      target.seed = target.seed >= 0.5 ? 1 : 0;
      target.trunk = target.seed;
      target.limbs.fill(1);
      target.ring = 1;
      target.ringGrowth = 0;
    }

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
    this.paintPortrait(stage);
    this.paintRing(stage);
    this.paintSteps();
    this.paintLabels(stage);

    const { context, canvas } = stage;
    const scale = canvas.width / (STAGE + OVERSCAN * 2);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (this.trunk <= 0.001 && this.seed < 0.98) return;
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

  /** The portrait shrinks into the seed that is planted on the ground line. */
  private paintPortrait({ element, portrait, photo, size }: Stage) {
    if (!portrait) return;
    write(element, "--tilt-x", this.pointer.tiltX.toFixed(3));
    write(element, "--tilt-y", this.pointer.tiltY.toFixed(3));
    const shrink = smoothstep(this.seed);
    const drop = shrink * shrink * (GROUND - 14 - STAGE / 2);
    write(portrait, "transform", `translate3d(0, ${((drop / STAGE) * size).toFixed(2)}px, 0) scale(${lerp(1, 0.034, shrink).toFixed(4)})`);
    write(portrait, "--seed", smoothstep((this.seed - 0.42) / 0.4).toFixed(3));
    write(portrait, "visibility", this.trunk > 0.3 ? "hidden" : "visible");
    if (photo) write(photo, "opacity", (1 - smoothstep((this.seed - 0.5) / 0.32)).toFixed(3));
  }

  private paintRing({ arcs, soil, factNodes, pinned }: Stage) {
    for (const arc of arcs) write(arc, "stroke-dashoffset", (1 - this.ring).toFixed(4));
    if (soil) {
      const planted = pinned ? smoothstep((this.seed - 0.35) / 0.6) : 1;
      write(soil, "opacity", planted.toFixed(3));
      write(soil, "transform", `scaleX(${lerp(0.4, 1, planted).toFixed(3)})`);
    }
    const line = this.scroll + this.height * 0.86;
    factNodes.forEach((node, index) => {
      node.toggleAttribute("data-on", (this.facts[index] ?? Infinity) < line);
      node.toggleAttribute("data-gone", this.seed > 0.4);
    });
  }

  /** The text of each step follows its limb. */
  private paintSteps() {
    this.steps.forEach(({ fill, sprouts }, index) => {
      const growth = this.limbs[index] ?? 1;
      if (fill) write(fill, "transform", `scaleY(${growth.toFixed(4)})`);
      for (const { element, at } of sprouts) write(element, "--on", clamp((growth - at) * 6).toFixed(3));
    });
  }

  private paintLabels({ labels }: Stage) {
    const complete = this.active >= this.limbs.length;
    labels.forEach((label, index) => {
      const tuft = skillTree.tufts[index];
      const open = this.limbs[tuft.layer] > tuft.birth + 0.08;
      const shown = this.highlight === tuft.name || (complete ? this.matchesFilter(index) : tuft.layer === this.active);
      label.toggleAttribute("data-on", open && shown);
    });
  }
}
