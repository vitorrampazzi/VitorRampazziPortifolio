/**
 * Espelho dos valores hex do bloco `:root` de `src/styles/ediv-tokens.css`.
 * Usado só onde não há CSS: cor da barra do navegador, manifesto e imagem de
 * compartilhamento. O CSS é a fonte; `tests/ediv-tokens.test.ts` falha se algum
 * valor daqui divergir dele.
 */
export const ediv = {
  canvas: "#ffffff",
  surface: "#ffffff",
  inset: "#edf1ee",
  deep: "#e5ebe7",
  line: "#c9d3cd",
  border: "#b6c4bc",
  controlBorder: "#667e73",
  text: "#182a26",
  muted: "#4b625a",
  accent: "#22675c",
  green: "#246c4b",
  red: "#ad3244",
  primary: "#28665f",
  primaryHover: "#20564f",
  onAccent: "#ffffff",
  raised: "#e2eae5",
  graphicSurface: "#e2eee8",
} as const;
