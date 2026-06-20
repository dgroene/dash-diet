export interface User {
  userId: string;
  targetWeight: number | null;
  dashMode: 'standard' | 'strict';
}

export interface Meal {
  userId: string;
  sk: string;
  mealId: string;
  date: string;
  description: string;
  photoS3Key?: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  saturated_fat_g: number;
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  magnesium_mg: number;
  fiber_g: number;
  loggedAt: string;
}

export interface NutrientTotals {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  saturated_fat_g: number;
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  magnesium_mg: number;
  fiber_g: number;
}

export interface DashTargets {
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  magnesium_mg: number;
  fiber_g: number;
  fat_pct: number;
  saturated_fat_pct: number;
}

export interface DashboardData {
  date: string;
  totals: NutrientTotals;
  targets: DashTargets;
  score: number | null;
  breakdown: Record<string, number>;
  meals: Meal[];
  weight: number | null;
  hasData: boolean;
}

export interface WeightEntry {
  userId: string;
  date: string;
  weightLbs: number;
  loggedAt: string;
}

export interface AnalysisResult {
  description: string;
  items: string[];
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  saturated_fat_g: number;
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  magnesium_mg: number;
  fiber_g: number;
  confidence: 'high' | 'medium' | 'low';
  notes: string;
  photoS3Key?: string;
}

export interface DailyAdvice {
  advice: string;
  encouragement: string;
  date: string;
}
