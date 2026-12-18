import type { JourneyItem } from "./types";

/**
 * Trajetória: formação, experiência e projetos.
 * Preencha `period` (ex.: "2024 — atual") quando quiser exibir datas;
 * campos vazios não aparecem no site.
 */
export const journey: JourneyItem[] = [
  {
    id: "fiap",
    track: "Formação",
    title: "Engenharia de Software",
    organization: "FIAP",
    period: "",
    status: "Em andamento",
    description:
      "Graduação em Engenharia de Software, onde construo a base técnica em desenvolvimento, arquitetura e boas práticas de engenharia.",
  },
  {
    id: "salesforce",
    track: "Experiência",
    title: "Desenvolvimento Salesforce",
    organization: "MATH Group",
    period: "",
    status: "",
    description:
      "Atuação em sustentação e desenvolvimento no ecossistema Salesforce, com Apex, LWC, Flow e SOQL, e versionamento com Flosum e Git.",
    tags: ["Apex", "LWC", "Flow", "SOQL", "Flosum", "Git"],
  },
  {
    id: "escola-do-dividendo",
    track: "Projeto",
    title: "Escola do Dividendo",
    organization: "Projeto pessoal",
    period: "",
    status: "",
    description:
      "Participação no desenvolvimento e na evolução de uma plataforma educacional sobre investimentos em empresas pagadoras de dividendos.",
    link: { label: "Ver o case", href: "/projetos/escola-do-dividendo" },
  },
];
