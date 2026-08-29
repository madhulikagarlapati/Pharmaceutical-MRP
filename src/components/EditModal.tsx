import { useState } from 'react';

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'date' | 'boolean';
  options?: string[];
  span?: 2;
  readonly?: boolean;
}

interface Props {
  title: string;
  fields: FieldDef[];
  initialValues: Record<string, unknown>;
  onSave: (values: Record<string, unknown>) => void;
  onClose: () => void;
}

export default function EditModal({ title, fields, initialValues, onSave, onClose }: Props) {
  const [values, setValues] = useState<Record<string, unknown>>({ ...initialValues });
  const [saved, setSaved] = useState(false);

  function set(key: string, val: unknown) {
    setValues(prev => ({ ...prev, [key]: val }));
  }

  function handleSave() {
    onSave(values);
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 700);
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={onClose}
    >
      <div
        style={{ background: 'white', borderRadius: 14, width: '100%', maxWidth: 680, maxHeight: '88vh', overflow: 'auto', boxShadow: '0 24px 56px rgba(0,0,0,0.22)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '18px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg,#F8FAFC,#EFF6FF)', borderRadius: '14px 14px 0 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#EFF6FF', border: '1.5px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1120', margin: 0 }}>{title}</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 4 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>

        {/* Fields */}
        <div style={{ padding: '20px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {fields.map(f => (
              <div key={f.key} style={{ gridColumn: f.span === 2 ? 'span 2' : 'auto' }}>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#374151', marginBottom: 5, letterSpacing: '0.01em' }}>{f.label}</label>
                {f.type === 'select' ? (
                  <select
                    className="form-input form-select"
                    value={String(values[f.key] ?? '')}
                    onChange={e => set(f.key, e.target.value)}
                    disabled={f.readonly}
                    style={{ fontSize: 13, background: f.readonly ? '#F8FAFC' : 'white' }}
                  >
                    {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === 'boolean' ? (
                  <select
                    className="form-input form-select"
                    value={values[f.key] ? 'true' : 'false'}
                    onChange={e => set(f.key, e.target.value === 'true')}
                    disabled={f.readonly}
                    style={{ fontSize: 13 }}
                  >
                    <option value="true">Yes / Active</option>
                    <option value="false">No / Inactive</option>
                  </select>
                ) : (
                  <input
                    className="form-input"
                    type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                    value={String(values[f.key] ?? '')}
                    onChange={e => set(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}
                    readOnly={f.readonly}
                    style={{ fontSize: 13, background: f.readonly ? '#F8FAFC' : 'white', fontFamily: f.type === 'number' ? 'JetBrains Mono, monospace' : 'inherit' }}
                  />
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 20, paddingTop: 16, borderTop: '1px solid #F1F5F9' }}>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              style={{ minWidth: 100, background: saved ? '#059669' : undefined, borderColor: saved ? '#059669' : undefined }}
            >
              {saved ? (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Saved!
                </>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="white" strokeWidth="2"/><polyline points="17,21 17,13 7,13 7,21" stroke="white" strokeWidth="2"/><polyline points="7,3 7,8 15,8" stroke="white" strokeWidth="2"/></svg>
                  Save Changes
                </>
              )}
            </button>
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
