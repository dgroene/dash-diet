import { useState } from 'react';
import { topics } from '../data/education';
import { useIsMobile } from '../hooks/useMediaQuery';

export function LearnPage() {
  const isMobile = useIsMobile();
  const [selected, setSelected] = useState(topics[0].id);
  const topic = topics.find(t => t.id === selected)!;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 1.25rem', fontSize: isMobile ? '1.3rem' : '1.6rem', fontWeight: 700 }}>Learn DASH</h1>

      {/* Mobile: horizontal scrolling pill selector */}
      {isMobile && (
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.75rem', marginBottom: '1rem', scrollbarWidth: 'none' }}>
          {topics.map(t => (
            <button
              key={t.id}
              onClick={() => setSelected(t.id)}
              style={{
                flexShrink: 0, padding: '0.5rem 0.9rem', borderRadius: 20, cursor: 'pointer',
                fontSize: '0.8rem', fontWeight: selected === t.id ? 600 : 400, whiteSpace: 'nowrap',
                background: selected === t.id ? 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))' : 'rgba(255,255,255,0.08)',
                color: selected === t.id ? 'white' : 'var(--text-secondary)',
                border: selected === t.id ? 'none' : '1px solid var(--glass-border)',
              }}
            >
              {t.emoji} {t.title}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: isMobile ? 'block' : 'grid', gridTemplateColumns: '220px 1fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Desktop: sticky sidebar */}
        {!isMobile && <div className="glass" style={{ padding: '0.75rem', position: 'sticky', top: '1.5rem' }}>
          {topics.map(t => (
            <button
              key={t.id}
              onClick={() => setSelected(t.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                width: '100%', padding: '0.6rem 0.75rem', borderRadius: 9,
                cursor: 'pointer', textAlign: 'left', fontSize: '0.845rem',
                fontWeight: selected === t.id ? 600 : 400,
                background: selected === t.id ? 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(6,182,212,0.15))' : 'transparent',
                color: selected === t.id ? 'white' : 'var(--text-secondary)',
                border: selected === t.id ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent',
                transition: 'all 0.12s',
              }}
            >
              <span>{t.emoji}</span>
              <span>{t.title}</span>
            </button>
          ))}
        </div>}

        {/* Topic content */}
        <div className="glass" style={{ padding: isMobile ? '1.25rem' : '2rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{topic.emoji}</div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700 }}>{topic.title}</h2>
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '0.925rem', marginBottom: '1.5rem' }}>
            {topic.overview}
          </p>

          <section style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>
              Key Facts
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {topic.keyFacts.map((f, i) => (
                <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>{f}</li>
              ))}
            </ul>
          </section>

          {topic.include && (
            <section style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--success)' }}>
                Foods to Include
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {topic.include.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                    <span style={{ color: 'var(--success)', flexShrink: 0 }}>✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {topic.avoid && (
            <section style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--danger)' }}>
                Foods to Limit or Avoid
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {topic.avoid.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                    <span style={{ color: 'var(--danger)', flexShrink: 0 }}>✕</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>
              Practical Tips
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {topic.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--accent-cyan)', flexShrink: 0 }}>→</span>
                  <span style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}>{tip}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Did you know callout */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(6,182,212,0.08))',
            border: '1px solid rgba(6,182,212,0.25)',
            borderRadius: 12, padding: '1rem 1.25rem',
          }}>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-cyan)', marginBottom: 6, fontWeight: 600 }}>
              Did you know?
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.65 }}>
              {topic.didYouKnow}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
