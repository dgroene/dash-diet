import { useState, useEffect } from 'react';
import { format, subDays } from 'date-fns';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { getMealsRange, getWeight } from '../api';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import type { Meal, WeightEntry } from '../types';
import { computeComplianceScore, DASH_STANDARD_TARGETS, DASH_STRICT_TARGETS } from '../utils/dash';

type Range = 7 | 14 | 30 | 90;

interface DayPoint {
  date: string;
  label: string;
  score: number;
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  magnesium_mg: number;
  fiber_g: number;
  calories: number;
}

function buildDayPoints(meals: Meal[], dashMode: string): DayPoint[] {
  const targets = dashMode === 'strict' ? DASH_STRICT_TARGETS : DASH_STANDARD_TARGETS;
  const byDate: Record<string, Meal[]> = {};
  for (const m of meals) {
    if (!byDate[m.date]) byDate[m.date] = [];
    byDate[m.date].push(m);
  }
  return Object.entries(byDate).map(([date, ms]) => {
    const totals = ms.reduce((acc, m) => ({
      calories: acc.calories + m.calories,
      protein_g: acc.protein_g + m.protein_g,
      carbs_g: acc.carbs_g + m.carbs_g,
      fat_g: acc.fat_g + m.fat_g,
      saturated_fat_g: acc.saturated_fat_g + m.saturated_fat_g,
      sodium_mg: acc.sodium_mg + m.sodium_mg,
      potassium_mg: acc.potassium_mg + m.potassium_mg,
      calcium_mg: acc.calcium_mg + m.calcium_mg,
      magnesium_mg: acc.magnesium_mg + m.magnesium_mg,
      fiber_g: acc.fiber_g + m.fiber_g,
    }), { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, saturated_fat_g: 0, sodium_mg: 0, potassium_mg: 0, calcium_mg: 0, magnesium_mg: 0, fiber_g: 0 });

    const { score } = computeComplianceScore(totals, targets);
    return {
      date,
      label: format(new Date(date + 'T00:00:00'), 'M/d'),
      score,
      ...totals,
    };
  }).sort((a, b) => a.date.localeCompare(b.date));
}

const chartTooltipStyle = {
  contentStyle: { background: '#1e293b', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: '0.8rem' },
  labelStyle: { color: '#94a3b8' },
};

export function ProgressPage() {
  const { user } = useAuth();
  const [range, setRange] = useState<Range>(30);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const end = format(new Date(), 'yyyy-MM-dd');
    const start = format(subDays(new Date(), range - 1), 'yyyy-MM-dd');
    setLoading(true);
    Promise.all([
      getMealsRange(start, end),
      getWeight(start, end),
    ]).then(([m, w]) => {
      setMeals(m.data);
      setWeights([...w.data].sort((a, b) => a.date.localeCompare(b.date)));
    }).finally(() => setLoading(false));
  }, [range]);

  const isMobile = useIsMobile();
  const chartHeight = isMobile ? 180 : 220;
  const dayPoints = buildDayPoints(meals, user?.dashMode ?? 'standard');
  const weightPoints = weights.map(w => ({
    label: format(new Date(w.date + 'T00:00:00'), 'M/d'),
    weight: w.weightLbs,
    date: w.date,
  }));

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h1 style={{ margin: 0, fontSize: isMobile ? '1.3rem' : '1.6rem', fontWeight: 700 }}>Progress</h1>
        <div style={{ display: 'flex', gap: 4, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 4 }}>
          {([7, 14, 30, 90] as Range[]).map(r => (
            <button key={r} onClick={() => setRange(r)} style={{
              padding: '0.4rem 0.8rem', border: 'none', borderRadius: 8, cursor: 'pointer',
              fontSize: '0.82rem', fontWeight: range === r ? 600 : 400,
              background: range === r ? 'rgba(59,130,246,0.3)' : 'transparent',
              color: range === r ? 'white' : 'var(--text-secondary)',
            }}>
              {r}d
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem' }}>Loading data...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Weight trend */}
          <div className="glass" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Weight Trend (lbs)
            </h3>
            {weightPoints.length < 2 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>Log weight on multiple days to see your trend.</p>
            ) : (
              <ResponsiveContainer width="100%" height={chartHeight}>
                <LineChart data={weightPoints}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip {...chartTooltipStyle} formatter={(v) => [`${v} lbs`, 'Weight']} />
                  {user?.targetWeight && (
                    <ReferenceLine y={user.targetWeight} stroke="#06b6d4" strokeDasharray="4 4" label={{ value: 'Goal', fill: '#06b6d4', fontSize: 11 }} />
                  )}
                  <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* DASH compliance */}
          <div className="glass" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Daily DASH Compliance Score
            </h3>
            {!dayPoints.length ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>Log meals to see your compliance score trend.</p>
            ) : (
              <ResponsiveContainer width="100%" height={chartHeight}>
                <BarChart data={dayPoints}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip {...chartTooltipStyle} formatter={(v) => [`${v}`, 'Score']} />
                  <ReferenceLine y={75} stroke="#10b981" strokeDasharray="4 4" />
                  <Bar dataKey="score" fill="#3b82f6" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Sodium */}
          <div className="glass" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Daily Sodium Intake (mg)
            </h3>
            {!dayPoints.length ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={chartHeight}>
                <LineChart data={dayPoints}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip {...chartTooltipStyle} formatter={(v) => [`${Math.round(Number(v))} mg`, 'Sodium']} />
                  <ReferenceLine y={2300} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: '2300mg', fill: '#f59e0b', fontSize: 10 }} />
                  <ReferenceLine y={1500} stroke="#ef4444" strokeDasharray="4 4" label={{ value: '1500mg', fill: '#ef4444', fontSize: 10 }} />
                  <Line type="monotone" dataKey="sodium_mg" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Potassium / Calcium / Magnesium / Fiber */}
          <div className="glass" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Key Nutrients Over Time
            </h3>
            {!dayPoints.length ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={isMobile ? 200 : 260}>
                <LineChart data={dayPoints}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip {...chartTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '0.78rem', color: '#94a3b8' }} />
                  <Line type="monotone" dataKey="potassium_mg" name="Potassium (mg)" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="calcium_mg" name="Calcium (mg)" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="magnesium_mg" name="Magnesium (mg)" stroke="#a78bfa" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="fiber_g" name="Fiber (g)" stroke="#f59e0b" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
