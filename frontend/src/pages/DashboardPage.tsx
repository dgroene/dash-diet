import { useEffect, useState, useCallback } from 'react';
import { format } from 'date-fns';
import { getDashboard, getDailyAdvice, deleteMeal } from '../api';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import { ComplianceGauge } from '../components/ComplianceGauge';
import { NutrientBar } from '../components/NutrientBar';
import { MealLogModal } from '../components/MealLogModal';
import { WeightModal } from '../components/WeightModal';
import type { DashboardData, DailyAdvice } from '../types';

const today = format(new Date(), 'yyyy-MM-dd');

export function DashboardPage() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [data, setData] = useState<DashboardData | null>(null);
  const [advice, setAdvice] = useState<DailyAdvice | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingAdvice, setLoadingAdvice] = useState(true);
  const [showMealModal, setShowMealModal] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await getDashboard(today, user?.dashMode ?? 'standard');
      setData(res.data);
    } catch {
      setError('Failed to load dashboard.');
    } finally {
      setLoadingData(false);
    }
  }, [user?.dashMode]);

  useEffect(() => {
    fetchDashboard();
    getDailyAdvice()
      .then(r => setAdvice(r.data))
      .catch(() => {})
      .finally(() => setLoadingAdvice(false));
  }, [fetchDashboard]);

  async function handleDeleteMeal(mealId: string) {
    await deleteMeal(mealId, today);
    fetchDashboard();
  }

  if (loadingData) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ color: 'var(--text-secondary)' }}>Loading...</div>
      </div>
    );
  }

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  const gaugeSize = isMobile ? 120 : 150;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.25rem' }}>
        <h1 style={{ margin: 0, fontSize: isMobile ? '1.3rem' : '1.6rem', fontWeight: 700 }}>
          {greeting} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0', fontSize: '0.85rem' }}>
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.875rem', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      {/* Daily encouragement */}
      {!loadingAdvice && advice && (
        <div className="glass" style={{ padding: '0.875rem 1.1rem', marginBottom: '1rem', borderLeft: '3px solid var(--accent-cyan)' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
            ✨ {advice.encouragement}
          </p>
        </div>
      )}

      {/* Score + Tip grid */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        {/* DASH Score */}
        <div className="glass" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Today's DASH Score
          </h3>
          {data?.hasData
            ? <ComplianceGauge score={data.score ?? 0} size={gaugeSize} />
            : <div style={{ height: gaugeSize, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <span style={{ fontSize: '2rem', marginBottom: 8 }}>—</span>
                Log meals to see your score
              </div>
          }
          {data?.weight && (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              Weight: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{data.weight} lbs</span>
              {user?.targetWeight && (
                <span style={{ marginLeft: 6 }}>
                  ({(data.weight - user.targetWeight) > 0 ? '+' : ''}{(data.weight - user.targetWeight).toFixed(1)} from goal)
                </span>
              )}
            </div>
          )}
          <button className="btn-ghost" style={{ fontSize: '0.8rem', padding: '0.4rem 0.9rem', minHeight: 44 }} onClick={() => setShowWeightModal(true)}>
            {data?.weight ? '↺ Update Weight' : '+ Log Weight'}
          </button>
        </div>

        {/* Personalized advice */}
        <div className="glass" style={{ padding: '1.25rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            ✦ Today's Tip
          </h3>
          {loadingAdvice ? (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Generating your personalized advice...</div>
          ) : advice ? (
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.7 }}>
              {advice.advice}
            </p>
          ) : (
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Start logging meals to receive personalized DASH diet advice.
            </p>
          )}
        </div>
      </div>

      {/* Nutrient breakdown */}
      {data && (
        <div className="glass" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Nutrient Progress
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 0 : '0 2rem' }}>
            <NutrientBar label="Sodium" value={data.totals.sodium_mg} target={data.targets.sodium_mg} unit="mg" isMax />
            <NutrientBar label="Potassium" value={data.totals.potassium_mg} target={data.targets.potassium_mg} unit="mg" />
            <NutrientBar label="Calcium" value={data.totals.calcium_mg} target={data.targets.calcium_mg} unit="mg" />
            <NutrientBar label="Magnesium" value={data.totals.magnesium_mg} target={data.targets.magnesium_mg} unit="mg" />
            <NutrientBar label="Fiber" value={data.totals.fiber_g} target={data.targets.fiber_g} unit="g" />
            <NutrientBar label="Calories" value={data.totals.calories} target={2000} unit=" kcal" />
          </div>
        </div>
      )}

      {/* Today's meals */}
      <div className="glass" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Today's Meals
          </h3>
          <button className="btn-primary" style={{ fontSize: '0.82rem', padding: '0.5rem 1rem', minHeight: 44 }} onClick={() => setShowMealModal(true)}>
            + Log Meal
          </button>
        </div>

        {!data?.meals.length ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', textAlign: 'center', padding: '1.5rem 0', margin: 0 }}>
            No meals logged yet today. Log your first meal to get started!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {data.meals.map(meal => (
              <div key={meal.mealId} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.04)',
                borderRadius: 10, border: '1px solid var(--glass-border)',
              }}>
                <div style={{ flex: 1, minWidth: 0, marginRight: '0.5rem' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: isMobile ? 'normal' : 'nowrap' }}>{meal.description}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {meal.calories} kcal · {meal.sodium_mg}mg sodium
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteMeal(meal.mealId)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1rem', padding: '0.5rem', minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                  title="Delete meal"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showMealModal && (
        <MealLogModal date={today} onClose={() => setShowMealModal(false)} onSaved={fetchDashboard} />
      )}
      {showWeightModal && (
        <WeightModal date={today} currentWeight={data?.weight ?? null} onClose={() => setShowWeightModal(false)} onSaved={fetchDashboard} />
      )}
    </div>
  );
}
