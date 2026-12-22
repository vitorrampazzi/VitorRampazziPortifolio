import type { AboutFact } from "./types";

export const about = {
  /** Texto principal da seção "Sobre mim" (aparece em destaque). */
  lead: "No dia a dia, trabalho com desenvolvimento no ecossistema Salesforce: crio soluções com Flow, LWC, Apex e Agentforce, atuo também com Service Cloud e ajudo a evoluir soluções que outras pessoas usam para trabalhar.",

  paragraphs: [
    "Estudo Engenharia de Software na FIAP e gosto de entender o porquê das coisas: como uma arquitetura se organiza, por que uma decisão técnica faz sentido e como uma ideia solta vira algo que funciona de verdade.",
    "Essa curiosidade me leva a explorar novas tecnologias e a desenvolver projetos pessoais, como a Escola do Dividendo, plataforma educacional sobre investimentos em que fiz o desenvolvimento completo do site.",
  ],

  facts: [
    { label: "Formação", value: "Engenharia de Software", detail: "FIAP, em andamento" },
    { label: "Atuação", value: "Desenvolvimento Salesforce", detail: "Flow, LWC, Apex e Agentforce" },
    { label: "Interesses", value: "Software e arquitetura", detail: "E novas tecnologias" },
    { label: "Projetos", value: "Escola do Dividendo", detail: "E outros projetos pessoais" },
  ] satisfies AboutFact[],
};
