import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useMediaQuery';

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
  const isMobile = useIsMobile();

  function handleSignOut() {
    signOut();
    navigate('/login');
  }

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* Mobile header */}
        <header style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
          background: 'rgba(15,23,42,0.92)', backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--glass-border)',
          padding: '0.75rem 1rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span className="gradient-text" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            DASH Diet AI
          </span>
          <button className="btn-ghost" style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }} onClick={handleSignOut}>
            Sign out
          </button>
        </header>

        {/* Main content — padded for header + bottom nav */}
        <main style={{ flex: 1, padding: '1rem', paddingTop: 'calc(56px + 1rem)', paddingBottom: 'calc(64px + env(safe-area-inset-bottom, 0px) + 0.5rem)' }}>
          {children}
        </main>

        {/* Bottom tab bar */}
        <nav style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
          background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)',
          borderTop: '1px solid var(--glass-border)',
          display: 'flex',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}>
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.6rem 0.25rem',
                textDecoration: 'none',
                color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                fontSize: '0.65rem',
                fontWeight: isActive ? 600 : 400,
                gap: '0.2rem',
                borderTop: isActive ? '2px solid var(--accent-cyan)' : '2px solid transparent',
                transition: 'color 0.15s',
              })}
            >
              <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    );
  }

  // Desktop sidebar layout
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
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

      <main style={{ marginLeft: 220, flex: 1, padding: '2rem', maxWidth: 'calc(100vw - 220px)' }}>
        {children}
      </main>
    </div>
  );
}
