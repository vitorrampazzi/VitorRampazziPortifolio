import { useEffect, useEffectEvent, type RefObject } from "react";
import { clamp } from "@/lib/tree/math";

/** A point of the element (0 = top, 1 = bottom) and the line of the screen it meets (0 = top, 1 = bottom). */
type Meeting = readonly [point: number, line: number];

type ScrollRange = {
  /** Element to follow; without it, the whole page. */
  target?: RefObject<HTMLElement | null>;
  from: Meeting;
  to: Meeting;
};

/**
 * Follows the reader through an element, from 0 to 1. The page is measured when
 * its layout changes, never while it scrolls: phones have no time for that.
 */
export function useScrollProgress({ target, from, to }: ScrollRange, onProgress: (progress: number) => void) {
  const notify = useEffectEvent(onProgress);
  const [fromPoint, fromLine] = from;
  const [toPoint, toLine] = to;

  useEffect(() => {
    const element = target ? target.current : document.documentElement;
    if (!element) return;
    let start = Infinity;
    let end = Infinity;
    let last = -1;

    const update = () => {
      // Scrolling before the first measure says nothing about the element.
      if (start === Infinity) return;
      const progress = end > start ? clamp((window.scrollY - start) / (end - start)) : 0;
      if (progress === last) return;
      last = progress;
      notify(progress);
    };
    const measure = () => {
      const box = element.getBoundingClientRect();
      const top = box.top + window.scrollY;
      start = top + box.height * fromPoint - window.innerHeight * fromLine;
      end = top + box.height * toPoint - window.innerHeight * toLine;
      update();
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    sizes.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [target, fromPoint, fromLine, toPoint, toLine]);
}
