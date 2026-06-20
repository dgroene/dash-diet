import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⌂' },
  { to: '/calendar', label: 'Calendar', icon: '◷' },
  { to: '/progress', label: 'Progress', icon: '↗' },
  { to: '/learn', label: 'Learn', icon: '✦' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate('/login');
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <nav
        className="glass"
        style={{
          width: 220,
          minHeight: '100vh',
          padding: '2rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          borderRadius: 0,
          borderRight: '1px solid var(--glass-border)',
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 100,
        }}
      >
        <div style={{ marginBottom: '2rem', paddingLeft: '0.5rem' }}>
          <span className="gradient-text" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
            DASH Diet
          </span>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
            AI Nutrition Tracker
          </div>
        </div>

        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.75rem',
              borderRadius: 10,
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'white' : 'var(--text-secondary)',
              background: isActive
                ? 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(6,182,212,0.15))'
                : 'transparent',
              border: isActive ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent',
              transition: 'all 0.15s',
            })}
          >
            <span style={{ fontSize: '1.1rem', width: 20, textAlign: 'center' }}>{icon}</span>
            {label}
          </NavLink>
        ))}

        <div style={{ marginTop: 'auto' }}>
          <button className="btn-ghost" style={{ width: '100%' }} onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ marginLeft: 220, flex: 1, padding: '2rem', maxWidth: 'calc(100vw - 220px)' }}>
        {children}
      </main>
    </div>
  );
}
