import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, startOfWeek, endOfWeek } from 'date-fns';
import { getDashboard } from '../api';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import { ComplianceGauge } from '../components/ComplianceGauge';
import { NutrientBar } from '../components/NutrientBar';
import { MealLogModal } from '../components/MealLogModal';
import { WeightModal } from '../components/WeightModal';
import type { DashboardData } from '../types';

export function CalendarPage() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [viewDate, setViewDate] = useState(new Date());
  const [selected, setSelected] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [dayData, setDayData] = useState<DashboardData | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [loadingDay, setLoadingDay] = useState(false);
  const [showMealModal, setShowMealModal] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  // Fetch score for each day of the visible month
  useEffect(() => {
    const fetchScores = async () => {
      const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
      const results = await Promise.allSettled(
        daysInMonth.map(d =>
          getDashboard(format(d, 'yyyy-MM-dd'), user?.dashMode ?? 'standard')
            .then(r => ({ date: format(d, 'yyyy-MM-dd'), score: r.data.score }))
        )
      );
      const map: Record<string, number> = {};
      results.forEach(r => { if (r.status === 'fulfilled' && r.value.score !== null) map[r.value.date] = r.value.score as number; });
      setScores(prev => ({ ...prev, ...map }));
    };
    fetchScores();
  }, [viewDate, user?.dashMode]);

  useEffect(() => {
    if (!selected) return;
    setLoadingDay(true);
    getDashboard(selected, user?.dashMode ?? 'standard')
      .then(r => setDayData(r.data))
      .catch(() => setDayData(null))
      .finally(() => setLoadingDay(false));
  }, [selected, user?.dashMode]);

  function scoreColor(score: number | undefined) {
    if (score === undefined) return 'transparent';
    if (score >= 75) return 'var(--success)';
    if (score >= 50) return 'var(--warning)';
    return 'var(--danger)';
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 1.25rem', fontSize: isMobile ? '1.3rem' : '1.6rem', fontWeight: 700 }}>Calendar</h1>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 360px', gap: '1rem' }}>
        {/* Calendar grid */}
        <div className="glass" style={{ padding: '1.5rem' }}>
          {/* Month nav */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <button className="btn-ghost" style={{ padding: '0.4rem 0.8rem' }} onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1))}>
              ‹
            </button>
            <span style={{ fontWeight: 600 }}>{format(viewDate, 'MMMM yyyy')}</span>
            <button className="btn-ghost" style={{ padding: '0.4rem 0.8rem' }} onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1))}>
              ›
            </button>
          </div>

          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-secondary)', padding: '0.25rem 0' }}>{d}</div>
            ))}
          </div>

          {/* Days */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
            {days.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const inMonth = isSameMonth(day, viewDate);
              const isSelected = dateStr === selected;
              const score = scores[dateStr];
              const dot = inMonth && score !== undefined;

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelected(dateStr)}
                  style={{
                    position: 'relative',
                    padding: '0.5rem 0.25rem',
                    borderRadius: 8,
                    border: isSelected ? '1px solid var(--accent-blue)' : '1px solid transparent',
                    background: isSelected ? 'rgba(59,130,246,0.2)' : 'transparent',
                    color: !inMonth ? 'rgba(255,255,255,0.2)' : isToday(day) ? 'var(--accent-cyan)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: isToday(day) ? 700 : 400,
                    textAlign: 'center',
                    transition: 'all 0.12s',
                  }}
                >
                  {format(day, 'd')}
                  {dot && (
                    <div style={{
                      position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)',
                      width: 5, height: 5, borderRadius: '50%',
                      background: scoreColor(score),
                    }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {[['var(--success)', '≥75'], ['var(--warning)', '50–74'], ['var(--danger)', '<50']].map(([c, l]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
                {l}
              </div>
            ))}
          </div>
        </div>

        {/* Day detail */}
        <div>
          <div className="glass" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>
                {selected ? format(new Date(selected + 'T00:00:00'), 'MMMM d') : '—'}
              </h3>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button className="btn-ghost" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }} onClick={() => setShowWeightModal(true)}>⚖ Weight</button>
                <button className="btn-primary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }} onClick={() => setShowMealModal(true)}>+ Meal</button>
              </div>
            </div>

            {loadingDay ? (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading...</div>
            ) : dayData ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                  <ComplianceGauge score={dayData.score ?? 0} size={110} />
                </div>
                {dayData.weight && (
                  <div style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                    Weight: <strong style={{ color: 'var(--text-primary)' }}>{dayData.weight} lbs</strong>
                  </div>
                )}
                <NutrientBar label="Sodium" value={dayData.totals.sodium_mg} target={dayData.targets.sodium_mg} unit="mg" isMax />
                <NutrientBar label="Potassium" value={dayData.totals.potassium_mg} target={dayData.targets.potassium_mg} unit="mg" />
                <NutrientBar label="Fiber" value={dayData.totals.fiber_g} target={dayData.targets.fiber_g} unit="g" />
              </>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>No data for this day.</p>
            )}
          </div>

          {/* Meal list */}
          {dayData?.meals?.length ? (
            <div className="glass" style={{ padding: '1.25rem' }}>
              <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Meals</h4>
              {dayData.meals.map(m => (
                <div key={m.mealId} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--glass-border)', fontSize: '0.82rem' }}>
                  <div style={{ fontWeight: 500 }}>{m.description}</div>
                  <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{m.calories} kcal · {m.sodium_mg}mg Na</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {showMealModal && selected && (
        <MealLogModal date={selected} onClose={() => setShowMealModal(false)} onSaved={() => {
          getDashboard(selected, user?.dashMode ?? 'standard').then(r => {
            setDayData(r.data);
            if (r.data.score !== null) setScores(p => ({ ...p, [selected]: r.data.score as number }));
          });
        }} />
      )}
      {showWeightModal && selected && (
        <WeightModal date={selected} currentWeight={dayData?.weight ?? null} onClose={() => setShowWeightModal(false)} onSaved={() => {
          getDashboard(selected, user?.dashMode ?? 'standard').then(r => setDayData(r.data));
        }} />
      )}
    </div>
  );
}
