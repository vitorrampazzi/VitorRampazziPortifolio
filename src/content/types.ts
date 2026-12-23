export type ImageAsset = {
  /** Path inside /public, e.g. "/projects/meu-projeto/home.webp". */
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

/** Desktop screenshot with its mobile version, shown instead of it on phones. */
export type GalleryImage = ImageAsset & { mobile?: ImageAsset };

export type SiteConfig = {
  name: string;
  /** Short professional description, used in titles and structured data. */
  role: string;
  /** Job title for structured data. Leave empty to omit it. */
  jobTitle: string;
  headline: string;
  intro: string;
  description: string;
  keywords: string[];
  locale: string;
  /** Personal photo, cut out from its background. When null, the ring shows the VR monogram. */
  photo: ImageAsset | null;
  contact: {
    /** When empty, the e-mail does not appear anywhere on the site. */
    email: string;
    linkedin: string;
    github: string;
  };
  /** Public repository of this site. Leave empty to hide the link. */
  repository: string;
};

export type NavSection = {
  id: string;
  label: string;
};

export type AboutFact = {
  label: string;
  value: string;
  detail: string;
};

export type SkillGroup = "salesforce" | "fundamentos";

export type Skill = {
  name: string;
  description: string;
  group: SkillGroup;
};

export type SkillLayer = {
  id: string;
  name: string;
  description: string;
  skills: Skill[];
};

export type JourneyTrack = "Formação" | "Experiência" | "Projeto";

export type JourneyItem = {
  id: string;
  track: JourneyTrack;
  title: string;
  organization?: string;
  /** Free text, e.g. "2023 — atual". Hidden when empty. */
  period?: string;
  /** Short state, e.g. "Em andamento". Hidden when empty. */
  status?: string;
  description: string;
  tags?: string[];
  link?: { label: string; href: string };
};

export type Project = {
  /** URL segment: /projetos/<slug>. Use lowercase letters, numbers and hyphens. */
  slug: string;
  name: string;
  /** Kind of product, e.g. "Plataforma educacional". */
  type: string;
  /** Current state, e.g. "No ar". Hidden when empty. */
  status?: string;
  /** Optional year or period. Hidden when empty. */
  year?: string;
  /** One sentence shown on cards and in metadata. */
  summary: string;
  /** Longer overview for the case page. */
  overview: string;
  context: string;
  problem: string;
  /** What the product offers. Only list what really exists. */
  highlights: string[];
  /** Your participation, in your own words. */
  role: string;
  /** Specific contributions. Hidden when empty. */
  contributions: string[];
  stack: string[];
  links: {
    demo?: string;
    repository?: string;
  };
  /** Main desktop screenshot (16:10 works best). */
  cover: ImageAsset;
  /** Mobile screenshot (one screen) shown inside the phone frame. */
  mobile?: ImageAsset;
  /** Tall mobile capture that scrolls inside the phone when the site is seen on a phone. */
  mobilePage?: ImageAsset;
  /** Full-page capture used for the scrolling preview on the case page. */
  fullPage?: ImageAsset;
  gallery: GalleryImage[];
};
