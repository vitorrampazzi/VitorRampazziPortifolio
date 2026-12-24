"use client";

import { useEffect, useRef } from "react";
import { RingArt } from "@/components/growth/RingArt";
import { MonogramGlyph } from "@/components/brand/Monogram";
import { monogramStrokes, type MonogramStroke } from "@/lib/monogram";
import { drawLeaf, traceLeaf } from "@/lib/tree/draw";
import { clamp, createRandom, lerp, progressBetween, smoothstep } from "@/lib/tree/math";

/** Stage units (1000 per ring) for each unit of the 64-unit monogram grid. */
const SCALE = 13;
const CENTER = { x: 32.4, y: 32 };

type Flight = {
  x: number;
  y: number;
  angle: number;
  size: number;
  depth: 0 | 1 | 2;
  tone: number;
  /** Where the wind brings it from, relative to the landing point. */
  fromX: number;
  fromY: number;
  curl: number;
  spin: number;
  delay: number;
  phase: number;
};

/** Direction of the leaves in each stroke, so they follow the letter. */
const heading: Record<MonogramStroke, (x: number, y: number) => number> = {
  v: () => -1.94,
  stem: () => -Math.PI / 2,
  bowl: (x, y) => (x < 40 ? 0 : Math.atan2(y - 23.25, x - 40) + Math.PI / 2),
  leg: () => -2.2,
};

function planFlights(context: CanvasRenderingContext2D): Flight[] {
  const random = createRandom(23);
  const strokes = (Object.keys(monogramStrokes) as MonogramStroke[]).map((id) => ({ id, path: new Path2D(monogramStrokes[id]) }));
  const flights: Flight[] = [];
  const gap = 1.62;
  context.setTransform(1, 0, 0, 1, 0, 0);

  for (let row = 0; row < 41 / gap; row += 1) {
    for (let column = 0; column < 46 / gap; column += 1) {
      const gridX = 9.6 + (column + (row % 2) / 2) * gap + (random() - 0.5) * 0.7;
      const gridY = 12.4 + row * gap + (random() - 0.5) * 0.7;
      const stroke = strokes.find(({ path }) => context.isPointInPath(path, gridX, gridY));
      if (!stroke) continue;
      const depth = (flights.length % 3) as 0 | 1 | 2;
      flights.push({
        x: 500 + (gridX - CENTER.x) * SCALE,
        y: 500 + (gridY - CENTER.y) * SCALE,
        angle: heading[stroke.id](gridX, gridY) + (random() - 0.5) * 1.1,
        size: 38 + random() * 16,
        depth,
        tone: Math.floor(random() * 3),
        fromX: -900 - random() * 1500,
        fromY: -560 - random() * 640,
        curl: (random() - 0.35) * 420,
        spin: (random() - 0.5) * 13,
        delay: clamp((gridX - 10) / 45) * 0.26 + random() * 0.3,
        phase: random() * Math.PI * 2,
      });
    }
  }
  return flights.sort((a, b) => a.depth - b.depth);
}

/**
 * Last scene: leaves blown across the section land one by one and write the VR
 * monogram inside the ring. Scroll drives the wind; the pointer ruffles them.
 */
export function LeafMonogram({ className }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const section = box?.closest("section");
    const context = canvas?.getContext("2d");
    if (!box || !canvas || !section || !context) return;

    const flights = planFlights(context);
    const leafPath = new Path2D();
    traceLeaf(leafPath);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const arcs = box.querySelectorAll<SVGPathElement>("[data-ring-arc]");
    const pointer = { x: 0, y: 0, force: 0, target: 0 };
    const frameBox = { ratio: 1, left: 0, top: 0, size: 1, pageTop: 0 };
    // Read when they change, so a frame never forces a layout.
    let scroll = window.scrollY;
    let height = window.innerHeight;
    let progress = -1;
    let frame = 0;
    let last = 0;
    let visible = false;
    let skipped = false;

    const measure = () => {
      const sectionRect = section.getBoundingClientRect();
      const rect = box.getBoundingClientRect();
      frameBox.ratio = Math.min(window.devicePixelRatio || 1, 2);
      frameBox.left = rect.left - sectionRect.left;
      frameBox.top = rect.top - sectionRect.top;
      frameBox.size = rect.width;
      scroll = window.scrollY;
      height = window.innerHeight;
      frameBox.pageTop = rect.top + scroll;
      const canvasWidth = Math.round(sectionRect.width * frameBox.ratio);
      const canvasHeight = Math.round(sectionRect.height * frameBox.ratio);
      if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
      }
    };

    const paint = (time: number) => {
      const { ratio, left, top, size } = frameBox;
      const view = { scale: (size / 1000) * ratio, left: left * ratio, top: top * ratio };
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);

      for (const flight of flights) {
        const t = clamp((progress - flight.delay) / 0.44);
        if (t <= 0) continue;
        const landed = smoothstep(t);
        const air = 1 - landed;
        const arc = Math.sin(landed * Math.PI);
        let x = flight.x + flight.fromX * air + Math.sin(time * 1.6 + flight.phase) * 26 * air;
        let y = flight.y + flight.fromY * air * air + flight.curl * arc;
        let angle = flight.angle + flight.spin * air + Math.sin(time * 1.7 + flight.phase) * (0.06 + air * 0.4);

        if (pointer.force > 0.01) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const reach = Math.hypot(dx, dy) || 1;
          const push = clamp(1 - reach / 170) * pointer.force;
          x += (dx / reach) * push * 74;
          y += (dy / reach) * push * 74;
          angle += push * 1.4;
        }
        const leaf = { x, y, angle, size: flight.size * lerp(0.7, 1, landed), tone: flight.tone };
        drawLeaf(context, view, leafPath, leaf, flight.depth, clamp(t * 5), flight.depth === 2 && size > 420);
      }
      context.globalAlpha = 1;
      for (const arcPath of arcs) arcPath.style.strokeDashoffset = (1 - smoothstep(progress)).toFixed(3);
    };

    const tick = (now: number) => {
      frame = 0;
      if (!visible) return;
      const elapsed = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      const goal = reduced.matches
        ? 1
        : progressBetween(scroll, frameBox.pageTop - height * 0.92, frameBox.pageTop + frameBox.size / 2 - height * 0.64);
      progress = progress < 0 || reduced.matches ? goal : progress + (goal - progress) * (1 - Math.exp(-elapsed / 0.16));
      if (Math.abs(goal - progress) < 0.0006) progress = goal;
      pointer.force += (pointer.target - pointer.force) * (1 - Math.exp(-elapsed / 0.18));

      const moving = progress !== goal || Math.abs(pointer.target - pointer.force) > 0.01 || pointer.force > 0.01;
      skipped = !moving && !skipped;
      if (!skipped || reduced.matches) paint(reduced.matches ? 0 : now / 1000);
      if (!reduced.matches && (moving || progress > 0)) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      scroll = window.scrollY;
      wake();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      const rect = box.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 1000;
      pointer.y = ((event.clientY - rect.top) / rect.width) * 1000;
      pointer.target = 1;
      wake();
    };
    const onPointerLeave = () => {
      pointer.target = 0;
      wake();
    };

    const sizes = new ResizeObserver(() => {
      measure();
      wake();
    });
    sizes.observe(section);
    sizes.observe(document.body);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    visibility.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });
    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", onPointerLeave);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", onScroll);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <>
      <div ref={boxRef} aria-hidden="true" className={className}>
        <RingArt filled={0} />
        <svg viewBox="0 0 1000 1000" className="absolute inset-0 size-full fill-ediv-accent opacity-[0.07]">
          <g transform={`translate(${500 - CENTER.x * SCALE} ${500 - CENTER.y * SCALE}) scale(${SCALE})`}>
            <MonogramGlyph />
          </g>
        </svg>
      </div>
      {/* Covers the whole section, in front of the ring and behind the text. */}
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
    </>
  );
}
