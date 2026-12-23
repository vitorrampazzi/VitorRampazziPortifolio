/**
 * VR monogram on a 64-unit grid. The V shares its right stroke with the stem of
 * the R: cap line y=12, bar y=32, baseline y=52, stem x=28.
 */
export const monogramStrokes = {
  v: "M10.33 12H15.67L30.5 51.55V52H25.5Z",
  stem: "M25.5 12H30.5V52H25.5Z",
  bowl: "M28 12H40A11.25 11.25 0 0 1 40 34.5H28V29.5H40A6.25 6.25 0 0 0 40 17H28Z",
  leg: "M32.875 32H39.125L54.125 52H47.875Z",
} as const;

export type MonogramStroke = keyof typeof monogramStrokes;
