# Vitor Rampazzi | portfólio

Site pessoal de Vitor Rampazzi: quem sou, trajetória, tecnologias, projetos e contato.

No ar em <https://vitor-rampazzi.vercel.app>.

A identidade parte da ideia de **planta e produto**: o papel claro é o produto pronto, o azul-cobalto é a estrutura por trás dele. No hero, a página nasce como planta técnica e vira produto; a lente que segue o cursor (ou o botão "Mostrar estrutura", no celular e no teclado) revela a estrutura de novo.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components) com React 19 e TypeScript
- Tailwind CSS 4
- [Motion](https://motion.dev) para as animações, respeitando `prefers-reduced-motion`
- [Lucide](https://lucide.dev) para os ícones
- Vitest para os testes de conteúdo

## Rodando localmente

Requer Node.js 24.

```bash
npm install
npm run dev
```

O site abre em <http://localhost:3000>.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Serve o build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos das rotas e roda o TypeScript |
| `npm run test` | Testes de conteúdo (Vitest) |
| `npm run check` | Lint, tipos e testes em sequência |
| `npm run icons` | Regenera favicon e ícones a partir do monograma |

## Editando o conteúdo

Todo o conteúdo fica em [`src/content`](src/content). Os componentes só leem esses arquivos.

| Arquivo | Conteúdo |
| --- | --- |
| [`site.ts`](src/content/site.ts) | Nome, frase principal, textos de SEO, foto, e-mail, LinkedIn e GitHub |
| [`about.ts`](src/content/about.ts) | Texto da seção Sobre e fatos rápidos |
| [`skills.ts`](src/content/skills.ts) | Tecnologias, organizadas em camadas |
| [`journey.ts`](src/content/journey.ts) | Trajetória: formação, experiência e projetos |
| [`projects.ts`](src/content/projects.ts) | Projetos e seus cases |

Campos vazios (`""` ou listas vazias) não aparecem no site. Assim dá para deixar datas, cargos e contribuições em branco até ter a informação certa.

### Adicionar um projeto

1. Salve as imagens em `public/projects/<slug>/` (de preferência `.webp`): uma capa 16:10 (ex.: 2880×1800), uma tela de celular (ex.: 780×1688) e, se quiser, a página inteira e outras telas.
2. Em [`projects.ts`](src/content/projects.ts), copie o objeto de um projeto e troque `slug`, textos, links e dimensões das imagens.
3. Rode `npm run test` para validar os campos.

O card na home, a página `/projetos/<slug>`, a imagem de compartilhamento e a entrada no sitemap são gerados automaticamente.

### Foto pessoal

Salve a foto em `public/images/` e troque `photo: null` em [`site.ts`](src/content/site.ts) pelo objeto do comentário logo acima. Enquanto não houver foto, o espaço mostra a construção do monograma VR.

### E-mail

Preencha `contact.email` em [`site.ts`](src/content/site.ts). Com o campo vazio, o e-mail não aparece no site.

### Monograma e ícones

O monograma VR é desenhado em [`src/components/brand/Monogram.tsx`](src/components/brand/Monogram.tsx). Se mudar o desenho, atualize também `src/app/icon.svg`, `src/lib/og.tsx` e `scripts/generate-icons.mjs` e rode `npm run icons`.

## Estrutura

```
src/
  app/          rotas, metadata, imagens de compartilhamento, sitemap, robots e manifest
  components/   brand, layout, hero, sections, projects e ui
  content/      dados editáveis do site
  lib/          fontes, URL do site e utilitários
tests/          testes de conteúdo
scripts/        geração de ícones
```

## Deploy

O projeto na Vercel é conectado a este repositório: cada push na `main` publica em produção e as outras branches geram previews.

Variável opcional: `NEXT_PUBLIC_SITE_URL`, a URL canônica do site quando houver um domínio próprio. Sem ela, o site usa o domínio de produção da Vercel.

## Licenças das fontes

Archivo e Martian Mono são distribuídas sob a SIL Open Font License 1.1. As cópias em `src/assets/fonts`, usadas nas imagens de compartilhamento, acompanham as licenças [`OFL-Archivo.txt`](src/assets/fonts/OFL-Archivo.txt) e [`OFL-MartianMono.txt`](src/assets/fonts/OFL-MartianMono.txt).
