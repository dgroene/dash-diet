import type { NutrientTotals, DashTargets } from '../types';

export const DASH_STANDARD_TARGETS: DashTargets = {
  sodium_mg: 2300,
  potassium_mg: 4700,
  calcium_mg: 1250,
  magnesium_mg: 500,
  fiber_g: 30,
  fat_pct: 27,
  saturated_fat_pct: 6,
};

export const DASH_STRICT_TARGETS: DashTargets = {
  ...DASH_STANDARD_TARGETS,
  sodium_mg: 1500,
};

export function computeComplianceScore(
  totals: NutrientTotals,
  targets: DashTargets
): { score: number; breakdown: Record<string, number> } {
  const fatPct = totals.calories > 0 ? (totals.fat_g * 9 / totals.calories) * 100 : 0;
  const satFatPct = totals.calories > 0 ? (totals.saturated_fat_g * 9 / totals.calories) * 100 : 0;

  const components: Record<string, number> = {
    sodium: clamp(targets.sodium_mg, totals.sodium_mg, 'max'),
    potassium: clamp(targets.potassium_mg, totals.potassium_mg, 'min'),
    calcium: clamp(targets.calcium_mg, totals.calcium_mg, 'min'),
    magnesium: clamp(targets.magnesium_mg, totals.magnesium_mg, 'min'),
    fiber: clamp(targets.fiber_g, totals.fiber_g, 'min'),
    fat: clamp(targets.fat_pct, fatPct, 'max'),
    saturated_fat: clamp(targets.saturated_fat_pct, satFatPct, 'max'),
  };

  const weights: Record<string, number> = {
    sodium: 0.25, potassium: 0.20, calcium: 0.15,
    magnesium: 0.10, fiber: 0.15, fat: 0.10, saturated_fat: 0.05,
  };

  const score = Math.round(
    Object.entries(components).reduce((s, [k, v]) => s + v * weights[k], 0)
  );

  return { score, breakdown: components };
}

function clamp(target: number, actual: number, dir: 'min' | 'max'): number {
  if (dir === 'max') {
    if (actual <= target) return 100;
    return Math.max(0, Math.round(100 * (1 - (actual - target) / target)));
  }
  if (actual >= target) return 100;
  return Math.max(0, Math.round(100 * (actual / target)));
}
