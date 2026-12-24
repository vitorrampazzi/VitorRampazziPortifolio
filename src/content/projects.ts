import type { Project } from "./types";

/**
 * Projetos exibidos na home e em /projetos/<slug>.
 *
 * Para adicionar um projeto:
 * 1. Salve as imagens em /public/projects/<slug>/ (webp ou png). As versões `mobile`
 *    aparecem para quem abre o portfólio no celular.
 * 2. Copie o objeto abaixo, troque os textos e as dimensões das imagens.
 * A página do case, o sitemap e a imagem de compartilhamento são gerados sozinhos.
 */
export const projects: Project[] = [
  {
    slug: "escola-do-dividendo",
    name: "Escola do Dividendo",
    type: "Plataforma educacional",
    status: "No ar",
    year: "",
    summary:
      "Plataforma educacional sobre investimentos e análise de empresas pagadoras de dividendos.",
    overview:
      "A Escola do Dividendo ajuda investidores a entenderem as empresas por trás dos dividendos, reunindo informações fundamentalistas, análises e conteúdo educacional em um só lugar.",
    context:
      "Investir em dividendos vai além de olhar o percentual pago. Envolve conhecer o negócio, os riscos e o preço de cada empresa, com uma visão de longo prazo.",
    problem:
      "Entender as empresas por trás dos dividendos exige reunir informações fundamentalistas, contexto e análise. Nem sempre isso é simples para quem está começando a investir.",
    highlights: [
      "Pesquisas de empresas pagadoras de dividendos, com tese, riscos e margem de segurança",
      "Ranking de ações para comparar as empresas pesquisadas",
      "Aulas para estudar o negócio por trás de cada empresa",
      "Glossário e metodologia para consulta",
    ],
    role: "Fiz o desenvolvimento completo do site.",
    // Descreva aqui contribuições específicas, uma por item. Lista vazia não aparece.
    contributions: [],
    stack: ["Astro", "Vercel"],
    links: {
      demo: "https://escoladodividendo.com.br",
    },
    cover: {
      src: "/projects/escola-do-dividendo/home-desktop.webp",
      alt: "Página inicial da Escola do Dividendo com o título “Entenda as empresas por trás dos dividendos”.",
      width: 2880,
      height: 1800,
    },
    mobile: {
      src: "/projects/escola-do-dividendo/home-mobile.webp",
      alt: "Página inicial da Escola do Dividendo no celular.",
      width: 780,
      height: 1688,
      caption: "Página inicial.",
    },
    mobilePage: {
      src: "/projects/escola-do-dividendo/home-mobile-full.webp",
      alt: "Página inicial da Escola do Dividendo no celular, do título às pesquisas de ações.",
      width: 780,
      height: 6740,
    },
    fullPage: {
      src: "/projects/escola-do-dividendo/home-full.webp",
      alt: "Página inicial completa da Escola do Dividendo.",
      width: 1440,
      height: 4429,
    },
    gallery: [
      {
        src: "/projects/escola-do-dividendo/ranking-desktop.webp",
        alt: "Ranking de ações com dividend yield, P/L projetado e margem de segurança de cada empresa.",
        width: 2880,
        height: 1800,
        caption: "Ranking de ações: as empresas pesquisadas lado a lado.",
        mobile: {
          src: "/projects/escola-do-dividendo/ranking-mobile.webp",
          alt: "Ranking de ações da Escola do Dividendo no celular.",
          width: 780,
          height: 1688,
        },
      },
      {
        src: "/projects/escola-do-dividendo/aprender-desktop.webp",
        alt: "Área de aulas da Escola do Dividendo.",
        width: 2880,
        height: 1800,
        caption: "Aulas para estudar com visão de longo prazo.",
        mobile: {
          src: "/projects/escola-do-dividendo/aprender-mobile.webp",
          alt: "Área de aulas da Escola do Dividendo no celular.",
          width: 780,
          height: 1688,
        },
      },
      {
        src: "/projects/escola-do-dividendo/metodologia-desktop.webp",
        alt: "Página de metodologia da Escola do Dividendo.",
        width: 2880,
        height: 1800,
        caption: "Metodologia explicada para quem quer entender os critérios.",
        mobile: {
          src: "/projects/escola-do-dividendo/metodologia-mobile.webp",
          alt: "Página de metodologia da Escola do Dividendo no celular.",
          width: 780,
          height: 1688,
        },
      },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProject(slug: string): Project | undefined {
  if (projects.length < 2) return undefined;
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}
