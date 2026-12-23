import type { NavSection, SiteConfig } from "./types";

/**
 * Dados pessoais, links e textos principais.
 * Todos os links de contato do site vêm deste arquivo.
 */
export const site: SiteConfig = {
  name: "Vitor Rampazzi",
  role: "Engenharia de Software e desenvolvimento Salesforce",
  // Cargo oficial para os dados estruturados (SEO). Vazio = não informado.
  jobTitle: "",
  headline: "Transformando ideias em experiências digitais.",
  intro:
    "Estudante de Engenharia de Software e desenvolvedor interessado em tecnologia, desenvolvimento de software e criação de soluções digitais.",
  description:
    "Portfólio de Vitor Rampazzi, estudante de Engenharia de Software na FIAP e desenvolvedor no ecossistema Salesforce. Projetos, trajetória, tecnologias e contato.",
  keywords: [
    "Vitor Rampazzi",
    "portfólio",
    "Engenharia de Software",
    "FIAP",
    "Salesforce",
    "Apex",
    "LWC",
    "Salesforce Flow",
    "SOQL",
    "desenvolvedor",
  ],
  locale: "pt-BR",

  // Foto pessoal: recorte sem fundo (WebP ou PNG transparente), do peito para cima,
  // na proporção 880 × 1040. Use `null` para mostrar o monograma VR no lugar.
  photo: {
    src: "/images/vitor-rampazzi.webp",
    alt: "Retrato de Vitor Rampazzi",
    width: 880,
    height: 1040,
  },

  contact: {
    // E-mail exibido na seção de contato. Deixe "" para não exibir.
    email: "vitor.rampazzi@gmail.com",
    linkedin: "https://www.linkedin.com/in/vitor-rampazzi",
    github: "https://github.com/vitorrampazzi",
  },

  repository: "https://github.com/vitorrampazzi/VitorRampazziPortifolio",
};

/** Seções da página inicial, na ordem em que aparecem. */
export const sections: NavSection[] = [
  { id: "sobre", label: "Sobre" },
  { id: "tecnologias", label: "Tecnologias" },
  { id: "projetos", label: "Projetos" },
  { id: "trajetoria", label: "Trajetória" },
  { id: "contato", label: "Contato" },
];

/** "https://www.linkedin.com/in/fulano" -> "in/fulano" */
export function linkedinHandle(url: string): string {
  const match = url.match(/linkedin\.com\/(in\/[^/?#]+)/i);
  return match ? match[1] : url;
}

/** "https://github.com/fulano" -> "@fulano" */
export function githubHandle(url: string): string {
  const match = url.match(/github\.com\/([^/?#]+)/i);
  return match ? `@${match[1]}` : url;
}
