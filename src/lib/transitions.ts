/**
 * View transition classes for <ViewTransition enter/exit>, keyed by the
 * `transitionTypes` of the Link that started the navigation.
 * Matching CSS lives in globals.css (page-forward / page-back).
 */
export const pageTransition = {
  "nav-forward": "page-forward",
  "nav-back": "page-back",
  default: "none",
};
