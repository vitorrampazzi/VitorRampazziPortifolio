import { createContext, useContext } from "react";
import type { SkillGroup } from "@/content/types";

export type SkillFilter = "todas" | SkillGroup;

export type GrowthControls = {
  /** Keeps only one group of skills in full color on the finished tree. */
  setFilter: (filter: SkillFilter) => void;
  /** Lights up a single skill, or none with `null`. */
  setHighlight: (skill: string | null) => void;
};

export const GrowthContext = createContext<GrowthControls>({ setFilter: () => {}, setHighlight: () => {} });

export const useGrowth = () => useContext(GrowthContext);
