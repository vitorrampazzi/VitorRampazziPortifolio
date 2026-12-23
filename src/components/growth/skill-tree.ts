import { skillLayers } from "@/content/skills";
import { buildTree } from "@/lib/tree/layout";

/** The tree drawn on the site. Grows from `src/content/skills.ts`. */
export const skillTree = buildTree(skillLayers);

const groups = new Map(skillLayers.flatMap((layer) => layer.skills.map((skill) => [skill.name, skill.group] as const)));

/** Skill group of each tuft, in the same order as `skillTree.tufts`. */
export const tuftGroups = skillTree.tufts.map((tuft) => groups.get(tuft.name));
