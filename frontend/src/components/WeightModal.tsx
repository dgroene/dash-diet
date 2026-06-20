import { useState } from 'react';
import { logWeight } from '../api';
import { useIsMobile } from '../hooks/useMediaQuery';

interface Props {
  date: string;
  currentWeight: number | null;
  onClose: () => void;
  onSaved: () => void;
}

export function WeightModal({ date, currentWeight, onClose, onSaved }: Props) {
  const isMobile = useIsMobile();
  const [value, setValue] = useState(currentWeight?.toString() ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    const lbs = parseFloat(value);
    if (!lbs || lbs < 50 || lbs > 700) { setError('Enter a valid weight in lbs'); return; }
    setSaving(true);
    try {
      await logWeight(lbs, date);
      onSaved();
      onClose();
    } catch {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: isMobile ? 'flex-end' : 'center',
      justifyContent: 'center',
    }}>
      <div className="glass" style={{
        width: isMobile ? '100%' : 320,
        padding: '1.5rem',
        borderRadius: isMobile ? '20px 20px 0 0' : 16,
        paddingBottom: isMobile ? 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' : '1.5rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Log Weight</h2>
          <button className="btn-ghost" style={{ padding: '0.35rem 0.75rem' }} onClick={onClose}>✕</button>
        </div>

        <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
          Weight (lbs) for {date}
        </label>
        <input
          className="glass-input"
          type="number"
          step="0.1"
          placeholder="e.g. 175.5"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          autoFocus
        />
        {error && <p style={{ color: 'var(--danger)', fontSize: '0.82rem', margin: '0.4rem 0 0' }}>{error}</p>}

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
