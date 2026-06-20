import { useState } from 'react';
import { updateProfile } from '../api';
import { useAuth } from '../context/AuthContext';

export function SettingsPage() {
  const { user, signIn, token } = useAuth();
  const [targetWeight, setTargetWeight] = useState(user?.targetWeight?.toString() ?? '');
  const [dashMode, setDashMode] = useState<'standard' | 'strict'>(user?.dashMode ?? 'standard');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const tw = targetWeight ? parseFloat(targetWeight) : null;
      await updateProfile(tw, dashMode);
      if (token && user) {
        signIn(token, { ...user, targetWeight: tw, dashMode });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 1.5rem', fontSize: '1.6rem', fontWeight: 700 }}>Settings</h1>

      <div className="glass" style={{ padding: '1.75rem' }}>
        <h2 style={{ margin: '0 0 1.5rem', fontSize: '1rem', fontWeight: 600 }}>Profile & DASH Preferences</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
              Target Weight (lbs)
            </label>
            <input
              className="glass-input"
              type="number"
              step="0.5"
              placeholder="e.g. 165"
              value={targetWeight}
              onChange={e => setTargetWeight(e.target.value)}
            />
            <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Used in your personalized advice and progress chart.
            </p>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
              DASH Mode
            </label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {(['standard', 'strict'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setDashMode(mode)}
                  style={{
                    flex: 1, padding: '0.75rem', borderRadius: 10, cursor: 'pointer',
                    background: dashMode === mode ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.04)',
                    border: dashMode === mode ? '1px solid rgba(59,130,246,0.4)' : '1px solid var(--glass-border)',
                    color: dashMode === mode ? 'white' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', textTransform: 'capitalize' }}>{mode}</div>
                  <div style={{ fontSize: '0.75rem', marginTop: 2, opacity: 0.8 }}>
                    {mode === 'standard' ? '≤2300mg sodium/day' : '≤1500mg sodium/day'}
                  </div>
                </button>
              ))}
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Strict DASH is recommended for people with hypertension or kidney disease. Consult your doctor.
            </p>
          </div>

          {error && <p style={{ margin: 0, color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</p>}
          {saved && <p style={{ margin: 0, color: 'var(--success)', fontSize: '0.85rem' }}>✓ Settings saved</p>}

          <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ alignSelf: 'flex-start' }}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
