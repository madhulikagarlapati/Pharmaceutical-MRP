import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import type { Material } from '../data/store';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

export default function MaterialMaster({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const materials = data.materials;
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [editIdx, setEditIdx] = useState<number | null>(null);

  const filtered = materials.filter(m =>
    (typeFilter === 'All' || m.type === typeFilter) &&
    (m.name.toLowerCase().includes(search.toLowerCase()) || m.code.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Material Master</h1>
          <p className="page-subtitle">Manage the master data for all raw materials, excipients, and packaging</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="7,10 12,15 17,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            Import
          </button>
          <button className="btn btn-secondary btn-sm">Export</button>
          <button className="btn btn-primary btn-sm">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
            Add Material
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Materials', value: materials.length, color: '#1D4ED8' },
          { label: 'API', value: materials.filter(m => m.type === 'API').length, color: '#7C3AED' },
          { label: 'Excipients', value: materials.filter(m => m.type === 'Excipient').length, color: '#0284C7' },
          { label: 'Primary Packaging', value: materials.filter(m => m.type === 'Primary Packaging').length, color: '#059669' },
          { label: 'Secondary Packaging', value: materials.filter(m => m.type === 'Secondary Packaging').length, color: '#D97706' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '10px 14px', marginBottom: 12 }}>
        <div className="filter-bar">
          <div style={{ position: 'relative', maxWidth: 300 }}>
            <svg style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            <input className="form-input" placeholder="Search code or name..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 30, fontSize: 12.5 }} />
          </div>
          <select className="form-input form-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ width: 180, fontSize: 12.5 }}>
            <option value="All">All Types</option>
            <option>API</option>
            <option>Excipient</option>
            <option>Primary Packaging</option>
            <option>Secondary Packaging</option>
          </select>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#94A3B8' }}>{filtered.length} materials</span>
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Material Name</th>
                <th>Type</th>
                <th>UOM</th>
                <th>Supplier</th>
                <th>Lead Time</th>
                <th style={{ textAlign: 'right' }}>MOQ</th>
                <th style={{ textAlign: 'right' }}>Min Stock</th>
                <th style={{ textAlign: 'right' }}>Reorder Level</th>
                <th>Shelf Life</th>
                <th>Storage</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, i) => (
                <tr key={`m-${i}`} style={{ cursor: 'pointer' }} onClick={() => { setSelectedMaterial(m); }}>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{m.code}</span></td>
                  <td style={{ fontWeight: 500 }}>{m.name}</td>
                  <td><span className="badge badge-info">{m.type}</span></td>
                  <td>{m.uom}</td>
                  <td style={{ fontSize: 12 }}>{m.supplier}</td>
                  <td style={{ fontSize: 12 }}>{m.leadTime} days</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.moq.toLocaleString()}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.minStock.toLocaleString()}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.reorderLevel.toLocaleString()}</td>
                  <td style={{ fontSize: 12 }}>{m.shelfLife ? `${m.shelfLife} months` : 'N/A'}</td>
                  <td style={{ fontSize: 11.5, color: '#64748B', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.storageCondition}</td>
                  <td><span className="badge badge-success">Active</span></td>
                  <td onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setSelectedMaterial(m)}>View</button>
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={e => { e.stopPropagation(); setEditIdx(materials.indexOf(m)); }}>Edit</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {selectedMaterial && editIdx === null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setSelectedMaterial(null)}>
          <div style={{ background: 'white', borderRadius: 12, width: '100%', maxWidth: 680, maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', margin: 0 }}>Material Detail — {selectedMaterial.code}</h2>
              <button onClick={() => setSelectedMaterial(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div style={{ padding: '20px 24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {[
                  { label: 'Material Code', value: selectedMaterial.code },
                  { label: 'Material Name', value: selectedMaterial.name },
                  { label: 'Material Type', value: selectedMaterial.type },
                  { label: 'UOM', value: selectedMaterial.uom },
                  { label: 'Supplier', value: selectedMaterial.supplier },
                  { label: 'Manufacturer', value: selectedMaterial.manufacturer },
                  { label: 'Lead Time (Days)', value: selectedMaterial.leadTime?.toString() || '' },
                  { label: 'MOQ', value: selectedMaterial.moq?.toString() || '' },
                  { label: 'Minimum Stock Level', value: selectedMaterial.minStock?.toString() || '' },
                  { label: 'Reorder Level', value: selectedMaterial.reorderLevel?.toString() || '' },
                  { label: 'Safety Stock', value: selectedMaterial.safetyStock?.toString() || '' },
                  { label: 'Shelf Life (Months)', value: selectedMaterial.shelfLife?.toString() || '' },
                  { label: 'Storage Conditions', value: selectedMaterial.storageCondition || '', span: 2 },
                ].map(f => (
                  <div key={f.label} style={{ gridColumn: (f as any).span ? `span ${(f as any).span}` : 'auto' }}>
                    <label className="form-label">{f.label}</label>
                    <input className="form-input" value={f.value} readOnly style={{ background: '#F8FAFC', fontSize: 12.5 }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {editIdx !== null && (
        <EditModal
          title={`Edit Material — ${materials[editIdx]?.code}`}
          fields={[
            { key: 'code', label: 'Material Code', readonly: true },
            { key: 'name', label: 'Material Name' },
            { key: 'type', label: 'Type', type: 'select', options: ['API','Excipient','Primary Packaging','Secondary Packaging'] },
            { key: 'uom', label: 'UOM' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'manufacturer', label: 'Manufacturer' },
            { key: 'leadTime', label: 'Lead Time (Days)', type: 'number' },
            { key: 'moq', label: 'MOQ', type: 'number' },
            { key: 'minStock', label: 'Min Stock Level', type: 'number' },
            { key: 'reorderLevel', label: 'Reorder Level', type: 'number' },
            { key: 'safetyStock', label: 'Safety Stock', type: 'number' },
            { key: 'presentStock', label: 'Present Stock', type: 'number' },
            { key: 'reqQty', label: 'Required Qty', type: 'number' },
            { key: 'shelfLife', label: 'Shelf Life (Months)', type: 'number' },
            { key: 'storageCondition', label: 'Storage Conditions', span: 2 },
          ]}
          initialValues={materials[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('materials', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
