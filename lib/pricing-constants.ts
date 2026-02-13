/**
 * Reduction percentages applied to (base + options) when customer removes
 * finish package, insulation, electrical, or interior framing.
 * Used by pricing-step and pdf-generator so calculations stay in sync.
 */
export const REDUCTION_PCT = {
  finishPackage: 15,
  insulation: 3,
  electrical: 4,
  interiorFraming: 5,
} as const
