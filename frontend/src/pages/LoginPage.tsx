import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../api';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await login(email, password);
        signIn(res.data.token, {
          userId: res.data.userId,
          targetWeight: res.data.targetWeight,
          dashMode: (res.data.dashMode as 'standard' | 'strict') ?? 'standard',
        });
      } else {
        const tw = targetWeight ? parseFloat(targetWeight) : undefined;
        const res = await register(email, password, tw);
        signIn(res.data.token, {
          userId: res.data.userId,
          targetWeight: tw ?? null,
          dashMode: 'standard',
        });
      }
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 className="gradient-text" style={{ margin: 0, fontSize: '2rem', fontWeight: 800 }}>
            DASH Diet AI
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: '0.9rem' }}>
            Your personalized nutrition assistant
          </p>
        </div>

        <div className="glass" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', gap: 4, marginBottom: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 4 }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, padding: '0.5rem', border: 'none', borderRadius: 8, cursor: 'pointer',
                fontSize: '0.875rem', fontWeight: mode === m ? 600 : 400,
                background: mode === m ? 'rgba(59,130,246,0.3)' : 'transparent',
                color: mode === m ? 'white' : 'var(--text-secondary)', transition: 'all 0.15s',
              }}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Email</label>
              <input className="glass-input" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Password</label>
              <input className="glass-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            </div>
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                  Target Weight (lbs) <span style={{ opacity: 0.6 }}>— optional</span>
                </label>
                <input className="glass-input" type="number" step="0.5" placeholder="e.g. 165" value={targetWeight} onChange={e => setTargetWeight(e.target.value)} />
              </div>
            )}

            {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', margin: 0 }}>{error}</p>}

            <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: '0.5rem', justifyContent: 'center' }}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
