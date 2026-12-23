import type { CSSProperties } from "react";
import { calloutOf } from "@/lib/tree/layout";
import { skillTree } from "./skill-tree";

/** Stage units (0–1000) to a share of the stage, as the CSS expects. */
const share = (value: number) => (value / 10).toFixed(2);

/**
 * Where the tree is drawn. The names are decorative: the text beside it lists
 * them all. With room, each name sits on its tuft. On the small docked stage,
 * one name at a time is called out from the edge of the ring (`.tree-label`).
 */
export function TreeCanvas() {
  return (
    <div aria-hidden="true">
      <canvas className="tree-canvas" />
      {skillTree.tufts.map((tuft, index) => {
        const { side, edge } = calloutOf(tuft);
        const style = {
          "--label-x": share(tuft.label.x),
          "--label-y": share(tuft.label.y),
          "--tuft-x": share(tuft.x),
          "--tuft-y": share(tuft.y),
          "--edge": share(edge),
          "--chars": tuft.name.length,
          "--delay": `${(index % 11) * 28}ms`,
        } as CSSProperties;
        return (
          <span key={tuft.name} data-tree-label="" data-side={side} className="tree-label" style={style}>
            {tuft.name}
          </span>
        );
      })}
    </div>
  );
}
