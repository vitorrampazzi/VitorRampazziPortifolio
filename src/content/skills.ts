import type { SkillGroup, SkillLayer } from "./types";

/**
 * Tecnologias organizadas pela camada do sistema em que atuam.
 * Para adicionar uma tecnologia, inclua um item em `skills` da camada certa.
 * `group` define o filtro: "salesforce" ou "fundamentos".
 * Não há níveis de proficiência de propósito.
 */
export const skillLayers: SkillLayer[] = [
  {
    id: "interface",
    name: "Interface",
    description: "O que as pessoas veem e usam.",
    skills: [
      { name: "HTML", description: "Estrutura e semântica das páginas.", group: "fundamentos" },
      { name: "CSS", description: "Layout, estilo e responsividade.", group: "fundamentos" },
      { name: "JavaScript", description: "Interatividade e lógica no navegador.", group: "fundamentos" },
      { name: "React", description: "Interfaces em componentes.", group: "fundamentos" },
      { name: "Tailwind CSS", description: "Estilo com classes utilitárias.", group: "fundamentos" },
      { name: "LWC", description: "Lightning Web Components, interface baseada em padrões web.", group: "salesforce" },
      { name: "Aura", description: "Framework de componentes Lightning.", group: "salesforce" },
    ],
  },
  {
    id: "logica",
    name: "Lógica de negócio",
    description: "Regras, integrações e processamento.",
    skills: [
      { name: "Apex", description: "Linguagem server-side da plataforma Salesforce.", group: "salesforce" },
      { name: "Java", description: "Linguagem orientada a objetos.", group: "fundamentos" },
      { name: "Spring Boot", description: "Framework Java para back-end.", group: "fundamentos" },
      { name: "Node.js", description: "JavaScript no back-end.", group: "fundamentos" },
      { name: "Python", description: "Linguagem de uso geral.", group: "fundamentos" },
    ],
  },
  {
    id: "dados",
    name: "Dados",
    description: "Consulta e organização da informação.",
    skills: [
      { name: "SOQL", description: "Consultas a dados dentro do Salesforce.", group: "salesforce" },
      { name: "SQL", description: "Consulta e modelagem de bancos relacionais.", group: "fundamentos" },
      { name: "MySQL", description: "Banco de dados relacional.", group: "fundamentos" },
      { name: "MongoDB", description: "Banco de dados orientado a documentos.", group: "fundamentos" },
    ],
  },
  {
    id: "automacao",
    name: "Automação",
    description: "Processos que rodam sem trabalho manual.",
    skills: [
      { name: "Salesforce Flow", description: "Automação declarativa de processos.", group: "salesforce" },
      { name: "Agentforce", description: "Agentes de IA na plataforma Salesforce.", group: "salesforce" },
    ],
  },
  {
    id: "plataforma",
    name: "Plataforma",
    description: "A base onde as soluções rodam.",
    skills: [
      { name: "Salesforce", description: "Plataforma de CRM e desenvolvimento em nuvem.", group: "salesforce" },
      { name: "Service Cloud", description: "Atendimento ao cliente no Salesforce.", group: "salesforce" },
    ],
  },
  {
    id: "entrega",
    name: "Versionamento e entrega",
    description: "Histórico, colaboração e deploy.",
    skills: [
      { name: "Git", description: "Versionamento e colaboração em código.", group: "fundamentos" },
      { name: "Flosum", description: "DevOps e deploy de metadados no Salesforce.", group: "salesforce" },
    ],
  },
];

export const skillFilters: { id: "todas" | SkillGroup; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "salesforce", label: "Salesforce" },
  { id: "fundamentos", label: "Fundamentos" },
];
