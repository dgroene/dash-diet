import { useState, useRef } from 'react';
import { analyzeMeal, logMeal } from '../api';
import { useIsMobile } from '../hooks/useMediaQuery';
import type { AnalysisResult } from '../types';

interface Props {
  date: string;
  onClose: () => void;
  onSaved: () => void;
}

type Tab = 'describe' | 'photo';

export function MealLogModal({ date, onClose, onSaved }: Props) {
  const isMobile = useIsMobile();
  const [tab, setTab] = useState<Tab>('describe');
  const [description, setDescription] = useState('');
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [editedAnalysis, setEditedAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setPhotoPreview(result);
      // Strip data URI prefix
      setPhotoBase64(result.split(',')[1]);
    };
    reader.readAsDataURL(file);
  }

  async function handleAnalyze() {
    setError('');
    setLoading(true);
    try {
      const payload: { description?: string; photoBase64?: string; mimeType?: string } = {};
      if (tab === 'describe' || description) payload.description = description;
      if (tab === 'photo' && photoBase64) { payload.photoBase64 = photoBase64; payload.mimeType = mimeType; }
      const res = await analyzeMeal(payload);
      setAnalysis(res.data);
      setEditedAnalysis(res.data);
    } catch {
      setError('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!editedAnalysis) return;
    setSaving(true);
    try {
      await logMeal({
        date,
        description: editedAnalysis.description || description,
        photoS3Key: editedAnalysis.photoS3Key,
        calories: editedAnalysis.calories,
        protein_g: editedAnalysis.protein_g,
        carbs_g: editedAnalysis.carbs_g,
        fat_g: editedAnalysis.fat_g,
        saturated_fat_g: editedAnalysis.saturated_fat_g,
        sodium_mg: editedAnalysis.sodium_mg,
        potassium_mg: editedAnalysis.potassium_mg,
        calcium_mg: editedAnalysis.calcium_mg,
        magnesium_mg: editedAnalysis.magnesium_mg,
        fiber_g: editedAnalysis.fiber_g,
      });
      onSaved();
      onClose();
    } catch {
      setError('Failed to save meal.');
    } finally {
      setSaving(false);
    }
  }

  function numField(key: keyof AnalysisResult, label: string) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{label}</label>
        <input
          className="glass-input"
          type="number"
          value={(editedAnalysis as unknown as Record<string, unknown>)?.[key] as number ?? 0}
          onChange={(e) => setEditedAnalysis(prev => prev ? ({ ...prev, [key]: parseFloat(e.target.value) || 0 }) : prev)}
          style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem' }}
        />
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: isMobile ? 'rgba(15,23,42,0.98)' : 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: isMobile ? 'flex-end' : 'center',
      justifyContent: 'center',
      padding: isMobile ? 0 : '1rem',
    }}>
      <div className="glass" style={{
        width: '100%',
        maxWidth: isMobile ? '100%' : 560,
        maxHeight: isMobile ? '92vh' : '90vh',
        overflowY: 'auto',
        padding: '1.5rem',
        borderRadius: isMobile ? '20px 20px 0 0' : 16,
        paddingBottom: isMobile ? 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' : '1.5rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Log a Meal</h2>
          <button className="btn-ghost" style={{ padding: '0.35rem 0.75rem' }} onClick={onClose}>✕</button>
        </div>

        {!analysis && (
          <>
            {/* Tab toggle */}
            <div style={{ display: 'flex', gap: 4, marginBottom: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 4 }}>
              {(['describe', 'photo'] as Tab[]).map(t => (
                <button key={t} onClick={() => setTab(t)} style={{
                  flex: 1, padding: '0.5rem', border: 'none', borderRadius: 8, cursor: 'pointer',
                  fontSize: '0.875rem', fontWeight: tab === t ? 600 : 400,
                  background: tab === t ? 'rgba(59,130,246,0.3)' : 'transparent',
                  color: tab === t ? 'white' : 'var(--text-secondary)',
                  transition: 'all 0.15s',
                }}>
                  {t === 'describe' ? '✎ Describe' : '📷 Photo'}
                </button>
              ))}
            </div>

            {tab === 'describe' && (
              <textarea
                className="glass-input"
                rows={4}
                placeholder="e.g. Grilled salmon with steamed broccoli and brown rice, about 6oz salmon..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ resize: 'vertical', fontFamily: 'inherit' }}
              />
            )}

            {tab === 'photo' && (
              <div>
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    border: '2px dashed var(--glass-border)', borderRadius: 12,
                    padding: '2rem', textAlign: 'center', cursor: 'pointer',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseOver={e => (e.currentTarget.style.borderColor = 'var(--accent-blue)')}
                  onMouseOut={e => (e.currentTarget.style.borderColor = 'var(--glass-border)')}
                >
                  {photoPreview
                    ? <img src={photoPreview} alt="preview" style={{ maxHeight: 200, borderRadius: 8, maxWidth: '100%' }} />
                    : <div style={{ color: 'var(--text-secondary)' }}>Click to upload a photo<br /><small>JPG, PNG, HEIC</small></div>
                  }
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
                {photoPreview && (
                  <textarea
                    className="glass-input"
                    rows={2}
                    placeholder="Optional: add context (e.g. 'large plate, restaurant portion')"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    style={{ marginTop: '0.75rem', resize: 'vertical', fontFamily: 'inherit' }}
                  />
                )}
              </div>
            )}

            {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginTop: '0.5rem' }}>{error}</p>}

            <button
              className="btn-primary"
              style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}
              onClick={handleAnalyze}
              disabled={loading || (tab === 'describe' ? !description.trim() : !photoBase64)}
            >
              {loading ? 'Analyzing...' : '✦ Analyze with AI'}
            </button>
          </>
        )}

        {analysis && editedAnalysis && (
          <>
            <div style={{ background: 'rgba(59,130,246,0.1)', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
              <strong style={{ color: 'var(--accent-cyan)' }}>{editedAnalysis.description}</strong>
              <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>{editedAnalysis.notes}</div>
              {editedAnalysis.confidence !== 'high' && (
                <div style={{ color: 'var(--warning)', marginTop: 4, fontSize: '0.8rem' }}>
                  Confidence: {editedAnalysis.confidence} — please review and adjust values below
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1rem' }}>
              {numField('calories', 'Calories (kcal)')}
              {numField('protein_g', 'Protein (g)')}
              {numField('carbs_g', 'Carbs (g)')}
              {numField('fat_g', 'Fat (g)')}
              {numField('saturated_fat_g', 'Sat. Fat (g)')}
              {numField('sodium_mg', 'Sodium (mg)')}
              {numField('potassium_mg', 'Potassium (mg)')}
              {numField('calcium_mg', 'Calcium (mg)')}
              {numField('magnesium_mg', 'Magnesium (mg)')}
              {numField('fiber_g', 'Fiber (g)')}
            </div>

            {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</p>}

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-ghost" onClick={() => { setAnalysis(null); setEditedAnalysis(null); setError(''); }}>
                ← Re-analyze
              </button>
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : '✓ Save Meal'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
