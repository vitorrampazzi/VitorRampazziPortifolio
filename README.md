# Vitor Rampazzi | portfólio

Site pessoal de Vitor Rampazzi: quem sou, trajetória, tecnologias, projetos e contato.

No ar em <https://vitor-rampazzi.vercel.app>.

A identidade conversa com a [Escola do Dividendo](https://escoladodividendo.com.br): a mesma paleta, o anel e a árvore. A página conta uma história que acompanha a rolagem: o retrato dentro do anel vira uma semente, a semente vira uma árvore, e cada camada de tecnologias é um galho. Depois, o projeto se abre a partir de um círculo, a trajetória cresce como um caule e folhas soltas montam o monograma VR no contato.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components) com React 19 e TypeScript
- Tailwind CSS 4
- Canvas 2D para a árvore e as folhas, sem biblioteca gráfica
- Animações ligadas à rolagem do próprio CSS para os textos, e [Motion](https://motion.dev) para as interações. Tudo respeita `prefers-reduced-motion`
- [Lucide](https://lucide.dev) para os ícones
- Vitest para os testes de conteúdo e da árvore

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
| `npm run test` | Testes de conteúdo e da árvore (Vitest) |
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

1. Salve as imagens em `public/projects/<slug>/` (de preferência `.webp`): uma capa 16:10 (ex.: 2880×1800), uma tela de celular (ex.: 780×1688) e, se quiser, a página inteira e outras telas. Quem abre o portfólio no celular vê as versões de celular (`mobile`, `mobilePage` e a `mobile` de cada tela da galeria); sem elas, aparece a imagem de computador.
2. Em [`projects.ts`](src/content/projects.ts), copie o objeto de um projeto e troque `slug`, textos, links e dimensões das imagens.
3. Rode `npm run test` para validar os campos.

O card na home, a página `/projetos/<slug>`, a imagem de compartilhamento e a entrada no sitemap são gerados automaticamente.

### Tecnologias e a árvore

A árvore é gerada a partir de [`skills.ts`](src/content/skills.ts): cada camada vira um galho e cada tecnologia, um tufo de folhas com o nome. Para incluir uma tecnologia, basta acrescentar o item na camada; o desenho se ajusta sozinho.

### Foto pessoal

A foto fica em `public/images/vitor-rampazzi.webp`, recortada e com fundo transparente, para a cabeça passar na frente do anel. Para trocar, salve outra imagem com fundo transparente e atualize `photo` em [`site.ts`](src/content/site.ts). Com `photo: null`, o espaço mostra o monograma VR.

### E-mail

O endereço da seção de contato fica em `contact.email`, em [`site.ts`](src/content/site.ts). Com o campo vazio, o e-mail não aparece no site.

### Monograma e ícones

O desenho do monograma VR fica em [`src/lib/monogram.ts`](src/lib/monogram.ts), usado no cabeçalho e nas folhas do contato. Se mudar o desenho, atualize também `src/app/icon.svg`, `src/lib/og.tsx` e `scripts/generate-icons.mjs` e rode `npm run icons`.

## Estrutura

```
src/
  app/          rotas, metadata, imagens de compartilhamento, sitemap, robots e manifest
  components/   brand, growth, layout, hero, sections, projects e ui
                (growth: anel, retrato e o motor que liga a árvore à rolagem)
  content/      dados editáveis do site
  lib/          fontes, URL do site, desenho da árvore e utilitários
tests/          testes de conteúdo e da árvore
scripts/        geração de ícones
```

## Deploy

O projeto na Vercel é conectado a este repositório: cada push na `main` publica em produção e as outras branches geram previews.

Variável opcional: `NEXT_PUBLIC_SITE_URL`, a URL canônica do site quando houver um domínio próprio. Sem ela, o site usa o domínio de produção da Vercel.

## Licenças das fontes

Archivo e Martian Mono são distribuídas sob a SIL Open Font License 1.1. As cópias em `src/assets/fonts`, usadas nas imagens de compartilhamento, acompanham as licenças [`OFL-Archivo.txt`](src/assets/fonts/OFL-Archivo.txt) e [`OFL-MartianMono.txt`](src/assets/fonts/OFL-MartianMono.txt).
