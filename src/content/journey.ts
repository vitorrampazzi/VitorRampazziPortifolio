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
    tags: ["Java", "Spring Boot", "React", "Tailwind CSS", "Node.js", "Python", "SQL", "MySQL", "MongoDB"],
  },
  {
    id: "salesforce",
    track: "Experiência",
    title: "Desenvolvimento Salesforce",
    organization: "MATH Group",
    period: "",
    status: "",
    description:
      "Desenvolvimento no ecossistema Salesforce com Flow, LWC, Apex, Agentforce e Service Cloud, consultas em SOQL e versionamento com Flosum e Git.",
    tags: ["Flow", "LWC", "Apex", "Agentforce", "Service Cloud", "SOQL", "Flosum", "Git"],
  },
  {
    id: "escola-do-dividendo",
    track: "Projeto",
    title: "Escola do Dividendo",
    organization: "Projeto pessoal",
    period: "",
    status: "",
    description:
      "Desenvolvimento completo do site de uma plataforma educacional sobre investimentos em empresas pagadoras de dividendos.",
    link: { label: "Ver o case", href: "/projetos/escola-do-dividendo" },
  },
];
