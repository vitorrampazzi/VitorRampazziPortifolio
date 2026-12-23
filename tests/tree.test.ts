import { describe, expect, it } from "vitest";
import { skillLayers } from "@/content/skills";
import { buildTree, GROUND, STAGE, type TreeLayer, type Tuft } from "@/lib/tree/layout";

type Label = Tuft["label"];

const overlaps = (a: Label, b: Label) =>
  Math.abs(a.x - b.x) < (a.width + b.width) / 2 && Math.abs(a.y - b.y) < (a.height + b.height) / 2;

function overlappingLabels(tufts: readonly Tuft[]) {
  return tufts.flatMap((tuft, index) =>
    tufts.slice(index + 1).flatMap((other) => (overlaps(tuft.label, other.label) ? [`${tuft.name} / ${other.name}`] : [])),
  );
}

describe("skill tree", () => {
  const tree = buildTree(skillLayers);

  it("grows one limb per layer and one tuft per skill", () => {
    expect(tree.limbs.map((limb) => limb.layer).sort()).toEqual(skillLayers.map((_, index) => index));
    const names = skillLayers.flatMap((layer) => layer.skills.map((skill) => skill.name));
    expect(tree.tufts.map((tuft) => tuft.name).sort()).toEqual([...names].sort());
  });

  it("gives every tuft its own leaves", () => {
    // Leaves with tuft -1 only fill the crown.
    const withLeaves = new Set(tree.leaves.map((leaf) => leaf.tuft).filter((tuft) => tuft >= 0));
    expect(withLeaves.size).toBe(tree.tufts.length);
  });

  it("draws the same tree on every visit", () => {
    expect(buildTree(skillLayers)).toEqual(tree);
  });

  it("keeps the skill names readable", () => {
    expect(overlappingLabels(tree.tufts)).toEqual([]);
  });

  it("stays inside the ring box and above the ground", () => {
    for (const { label } of tree.tufts) {
      expect(label.x - label.width / 2).toBeGreaterThanOrEqual(0);
      expect(label.x + label.width / 2).toBeLessThanOrEqual(STAGE);
      expect(label.y - label.height / 2).toBeGreaterThanOrEqual(0);
    }
    for (const leaf of tree.leaves) expect(leaf.y).toBeLessThan(GROUND);
  });

  it("adapts when layers and skills are added", () => {
    const layer = (id: number, size: number): TreeLayer => ({
      id: `camada-${id}`,
      skills: Array.from({ length: size }, (_, index) => ({ name: `Item ${id}.${index}` })),
    });
    for (const layers of [[layer(0, 1)], [layer(0, 3), layer(1, 0)], Array.from({ length: 8 }, (_, id) => layer(id, 4))]) {
      const other = buildTree(layers);
      expect(other.tufts).toHaveLength(layers.reduce((sum, { skills }) => sum + skills.length, 0));
      expect(overlappingLabels(other.tufts)).toEqual([]);
      for (const leaf of other.leaves) expect(Number.isFinite(leaf.x + leaf.y + leaf.angle + leaf.size)).toBe(true);
    }
  });
});
