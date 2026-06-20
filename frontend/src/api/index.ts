import { apiClient } from './client';
import type { AnalysisResult, DailyAdvice, DashboardData, Meal, WeightEntry } from '../types';

// Auth
export const register = (email: string, password: string, targetWeight?: number) =>
  apiClient.post<{ token: string; userId: string }>('/auth/register', { email, password, targetWeight });

export const login = (email: string, password: string) =>
  apiClient.post<{ token: string; userId: string; targetWeight: number | null; dashMode: string }>('/auth/login', { email, password });

export const updateProfile = (targetWeight: number | null, dashMode: string) =>
  apiClient.put('/auth/profile', { targetWeight, dashMode });

// Meals
export const getMeals = (date: string) =>
  apiClient.get<Meal[]>('/meals', { params: { date } });

export const getMealsRange = (start: string, end: string) =>
  apiClient.get<Meal[]>('/meals/range', { params: { start, end } });

export const logMeal = (meal: Omit<Meal, 'userId' | 'sk' | 'mealId' | 'loggedAt'>) =>
  apiClient.post<Meal>('/meals', meal);

export const deleteMeal = (mealId: string, date: string) =>
  apiClient.delete(`/meals/${mealId}`, { params: { date } });

export const analyzeMeal = (payload: { description?: string; photoBase64?: string; mimeType?: string }) =>
  apiClient.post<AnalysisResult>('/meals/analyze', payload);

// Weight
export const getWeight = (start?: string, end?: string) =>
  apiClient.get<WeightEntry[]>('/weight', { params: start && end ? { start, end } : {} });

export const logWeight = (weightLbs: number, date: string) =>
  apiClient.post('/weight', { weightLbs, date });

// Dashboard
export const getDashboard = (date: string, dashMode = 'standard') =>
  apiClient.get<DashboardData>('/dashboard', { params: { date, dashMode } });

// Advice
export const getDailyAdvice = () =>
  apiClient.get<DailyAdvice>('/advice/daily');
