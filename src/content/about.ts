import type { AboutFact } from "./types";

export const about = {
  /** Texto principal da seção "Sobre mim" (aparece em destaque). */
  lead: "No dia a dia, atuo com sustentação e desenvolvimento no ecossistema Salesforce: entendo como os sistemas se comportam, resolvo problemas reais e ajudo a evoluir soluções que outras pessoas usam para trabalhar.",

  paragraphs: [
    "Estudo Engenharia de Software na FIAP e gosto de entender o porquê das coisas: como uma arquitetura se organiza, por que uma decisão técnica faz sentido e como uma ideia solta vira algo que funciona de verdade.",
    "Essa curiosidade me leva a explorar novas tecnologias e a desenvolver projetos pessoais, como a Escola do Dividendo, plataforma educacional sobre investimentos em que participo do desenvolvimento e da evolução.",
  ],

  facts: [
    { label: "Formação", value: "Engenharia de Software", detail: "FIAP, em andamento" },
    { label: "Atuação", value: "Ecossistema Salesforce", detail: "Sustentação e desenvolvimento" },
    { label: "Interesses", value: "Software e arquitetura", detail: "E novas tecnologias" },
    { label: "Projetos", value: "Escola do Dividendo", detail: "E outros projetos pessoais" },
  ] satisfies AboutFact[],
};
