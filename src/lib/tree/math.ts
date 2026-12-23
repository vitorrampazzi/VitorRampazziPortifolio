export type Point = { x: number; y: number };

/** Cubic Bézier: start, two control points, end. */
export type Curve = readonly [Point, Point, Point, Point];

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Where `value` sits between `from` and `to`, limited to 0–1. */
export const progressBetween = (value: number, from: number, to: number) =>
  to === from ? (value >= to ? 1 : 0) : clamp((value - from) / (to - from));

export const smoothstep = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

/** Overshoots a little before settling, like a leaf that opens. */
export const easeOutBack = (value: number) => {
  const t = clamp(value) - 1;
  return 1 + 2.4 * t * t * t + 1.4 * t * t;
};

/** Seeded generator (mulberry32): the drawing is the same on every visit. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function curvePoint(curve: Curve, t: number): Point {
  const [a, b, c, d] = curve;
  const u = 1 - t;
  const wa = u * u * u;
  const wb = 3 * u * u * t;
  const wc = 3 * u * t * t;
  const wd = t * t * t;
  return { x: wa * a.x + wb * b.x + wc * c.x + wd * d.x, y: wa * a.y + wb * b.y + wc * c.y + wd * d.y };
}

/** Unit vector along the curve at `t`. */
export function curveDirection(curve: Curve, t: number): Point {
  const [a, b, c, d] = curve;
  const u = 1 - t;
  return unit({
    x: 3 * u * u * (b.x - a.x) + 6 * u * t * (c.x - b.x) + 3 * t * t * (d.x - c.x),
    y: 3 * u * u * (b.y - a.y) + 6 * u * t * (c.y - b.y) + 3 * t * t * (d.y - c.y),
  });
}

export function unit(vector: Point): Point {
  const length = Math.hypot(vector.x, vector.y) || 1;
  return { x: vector.x / length, y: vector.y / length };
}

/** Blends two directions and returns a unit vector. */
export const blend = (from: Point, to: Point, amount: number) =>
  unit({ x: lerp(from.x, to.x, amount), y: lerp(from.y, to.y, amount) });

/** Mixes two "#rrggbb" colors. `amount` is the share of the second one. */
export function mixHex(from: string, to: string, amount: number): string {
  const channel = (color: string, index: number) => parseInt(color.slice(1 + index * 2, 3 + index * 2), 16);
  const mixed = [0, 1, 2].map((index) => Math.round(lerp(channel(from, index), channel(to, index), amount)));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}
