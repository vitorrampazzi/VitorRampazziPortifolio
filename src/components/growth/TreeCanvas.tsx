import { skillTree } from "./skill-tree";

/** Where the tree is drawn. The names are decorative: the text beside it lists them all. */
export function TreeCanvas({ labels = false }: { labels?: boolean }) {
  return (
    <div aria-hidden="true">
      <canvas className="tree-canvas" />
      {labels
        ? skillTree.tufts.map((tuft, index) => (
            <span
              key={tuft.name}
              data-tree-label=""
              className="tree-label"
              style={{
                left: `${(tuft.label.x / 10).toFixed(2)}%`,
                top: `${(tuft.label.y / 10).toFixed(2)}%`,
                transitionDelay: `${(index % 11) * 28}ms`,
              }}
            >
              {tuft.name}
            </span>
          ))
        : null}
    </div>
  );
}
