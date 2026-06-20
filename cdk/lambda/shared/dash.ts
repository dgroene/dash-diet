export interface NutrientTotals {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  magnesium_mg: number;
  fiber_g: number;
  saturated_fat_g: number;
}

export interface DashTargets {
  sodium_mg: number; // max
  potassium_mg: number; // min
  calcium_mg: number; // min
  magnesium_mg: number; // min
  fiber_g: number; // min
  fat_pct: number; // max % of calories
  saturated_fat_pct: number; // max % of calories
}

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

  // Each component scored 0–100 (100 = fully meeting target)
  const components: Record<string, number> = {
    sodium: clampScore(targets.sodium_mg, totals.sodium_mg, 'max'),
    potassium: clampScore(targets.potassium_mg, totals.potassium_mg, 'min'),
    calcium: clampScore(targets.calcium_mg, totals.calcium_mg, 'min'),
    magnesium: clampScore(targets.magnesium_mg, totals.magnesium_mg, 'min'),
    fiber: clampScore(targets.fiber_g, totals.fiber_g, 'min'),
    fat: clampScore(targets.fat_pct, fatPct, 'max'),
    saturated_fat: clampScore(targets.saturated_fat_pct, satFatPct, 'max'),
  };

  // Weights: sodium is most important for DASH
  const weights: Record<string, number> = {
    sodium: 0.25,
    potassium: 0.20,
    calcium: 0.15,
    magnesium: 0.10,
    fiber: 0.15,
    fat: 0.10,
    saturated_fat: 0.05,
  };

  const score = Object.entries(components).reduce(
    (sum, [key, val]) => sum + val * weights[key],
    0
  );

  return { score: Math.round(score), breakdown: components };
}

function clampScore(target: number, actual: number, direction: 'min' | 'max'): number {
  if (direction === 'max') {
    if (actual <= target) return 100;
    // Over limit: score decreases linearly, 0 at 2x the limit
    return Math.max(0, Math.round(100 * (1 - (actual - target) / target)));
  } else {
    if (actual >= target) return 100;
    return Math.max(0, Math.round(100 * (actual / target)));
  }
}
