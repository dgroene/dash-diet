interface Props {
  label: string;
  value: number;
  target: number;
  unit: string;
  isMax?: boolean; // true = lower is better (sodium, fat)
}

export function NutrientBar({ label, value, target, unit, isMax = false }: Props) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  const met = isMax ? value <= target : value >= target;
  const color = met ? 'var(--success)' : pct >= 70 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.82rem' }}>
        <span style={{ color: 'var(--text-primary)' }}>{label}</span>
        <span style={{ color: 'var(--text-secondary)' }}>
          {Math.round(value)}{unit} / {Math.round(target)}{unit}
          {isMax && value > target && (
            <span style={{ color: 'var(--danger)', marginLeft: 4 }}>↑</span>
          )}
        </span>
      </div>
      <div style={{
        height: 6,
        borderRadius: 3,
        background: 'rgba(255,255,255,0.08)',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${Math.min(pct, 100)}%`,
          background: color,
          borderRadius: 3,
          transition: 'width 0.5s ease',
          boxShadow: `0 0 6px ${color}`,
        }} />
      </div>
    </div>
  );
}
