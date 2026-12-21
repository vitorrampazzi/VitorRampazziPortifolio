"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { SURFACE_EVENT } from "@/components/layout/SiteHeader";
import { cn } from "@/lib/cn";
import { FINE_POINTER, useMediaQuery } from "@/lib/use-media-query";

type Mode = "surface" | "blueprint";

const HeroContext = createContext<{ mode: Mode; toggle: () => void }>({
  mode: "surface",
  toggle: () => {},
});

/** True once the intro has played in this page session. */
let introPlayed = false;

type HeroStageProps = {
  surface: ReactNode;
  blueprint: ReactNode;
};

/**
 * Two drawings of the same composition: the finished surface and the blueprint
 * underneath. The blueprint is revealed by the intro, by the lens that follows
 * the cursor and by the "Mostrar estrutura" switch.
 */
export function HeroStage({ surface, blueprint }: HeroStageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const scanTimer = useRef<number | undefined>(undefined);

  const [mode, setMode] = useState<Mode>("surface");
  const [intro, setIntro] = useState(() => !introPlayed);
  const [lens, setLens] = useState(false);
  const [scanning, setScanning] = useState(false);

  const reduced = useReducedMotion();
  const finePointer = useMediaQuery(FINE_POINTER);

  // Depth: the composition drifts and fades slightly while the next section covers it.
  const { scrollYProgress } = useScroll({ target: wrapperRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.4]);

  const toggle = useCallback(() => {
    setMode((current) => (current === "surface" ? "blueprint" : "surface"));
    setScanning(true);
    window.clearTimeout(scanTimer.current);
    scanTimer.current = window.setTimeout(() => setScanning(false), 1100);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new Event(SURFACE_EVENT));
  }, [mode]);

  useEffect(() => () => window.clearTimeout(scanTimer.current), []);

  // The lens eases towards the pointer while it is over the stage.
  useEffect(() => {
    const stage = stageRef.current;
    if (!lens || !stage) return;
    const current = { ...target.current };
    let frame = 0;

    const draw = () => {
      const ease = reduced ? 1 : 0.22;
      current.x += (target.current.x - current.x) * ease;
      current.y += (target.current.y - current.y) * ease;
      stage.style.setProperty("--lx", `${current.x.toFixed(1)}px`);
      stage.style.setProperty("--ly", `${current.y.toFixed(1)}px`);
      if (labelRef.current) {
        labelRef.current.textContent = `x ${Math.round(current.x)} / y ${Math.round(current.y)}`;
      }
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [lens, reduced]);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!finePointer || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    target.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (!lens) {
      event.currentTarget.style.setProperty("--lx", `${target.current.x}px`);
      event.currentTarget.style.setProperty("--ly", `${target.current.y}px`);
      setLens(true);
    }
  };

  const contextValue = useMemo(() => ({ mode, toggle }), [mode, toggle]);

  return (
    <HeroContext.Provider value={contextValue}>
      <div ref={wrapperRef} className="relative">
        <motion.div
          ref={stageRef}
          className="hero-stage"
          data-mode={mode}
          data-lens={lens ? "on" : "off"}
          data-intro={intro ? "play" : undefined}
          data-scanning={scanning ? "true" : undefined}
          data-header-theme={mode === "blueprint" ? "blueprint" : undefined}
          style={reduced ? undefined : { y, opacity }}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setLens(false)}
          onAnimationEnd={(event) => {
            if (event.animationName === "hero-compile") {
              introPlayed = true;
              setIntro(false);
            }
          }}
        >
          <div className="hero-surface">{surface}</div>
          <div className="hero-blueprint bg-blueprint" aria-hidden="true" inert>
            {blueprint}
          </div>
          <div className="hero-scanline" aria-hidden="true" />
          <div className="hero-lens" aria-hidden="true">
            <span ref={labelRef} className="hero-lens-label text-spec" />
          </div>
        </motion.div>
      </div>
    </HeroContext.Provider>
  );
}

/** Switch that shows the blueprint of the whole hero. Works on touch screens too. */
export function StructureToggle() {
  const { mode, toggle } = useContext(HeroContext);
  const on = mode === "blueprint";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={toggle}
      className="group inline-flex items-center gap-3 rounded-full bg-ediv-canvas py-1 pl-1 pr-3 text-[0.95rem] font-[580] font-wide"
    >
      <SwitchTrack on={on} />
      Mostrar estrutura
    </button>
  );
}

/** Drawing of the switch inside the blueprint layer, kept in sync with the real one. */
export function StructureToggleGhost() {
  const { mode } = useContext(HeroContext);
  return (
    <span className="inline-flex items-center gap-3 rounded-full py-1 pl-1 pr-3 text-[0.95rem] font-[580] font-wide">
      <SwitchTrack on={mode === "blueprint"} ghost />
      Mostrar estrutura
    </span>
  );
}

function SwitchTrack({ on, ghost = false }: { on: boolean; ghost?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300",
        ghost
          ? "outline outline-1 outline-dashed outline-ediv-accent/80"
          : on
            ? "bg-ediv-primary"
            : "bg-ediv-line group-hover:bg-ediv-border",
      )}
    >
      <span
        className={cn(
          "absolute left-1 size-4 rounded-[0.3rem] transition-transform duration-300 ease-out-expo",
          ghost ? "outline outline-1 outline-ediv-accent" : on ? "bg-ediv-on-accent" : "bg-ediv-text",
          on && "translate-x-5",
        )}
      />
    </span>
  );
}
