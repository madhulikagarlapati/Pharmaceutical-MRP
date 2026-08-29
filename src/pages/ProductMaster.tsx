import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import type { Product } from '../data/store';
import EditModal, { FieldDef } from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

export default function ProductMaster({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const products = data.products;
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editIdx, setEditIdx] = useState<number | null>(null);

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Product Master</h1>
          <p className="page-subtitle">Manage finished product configurations and batch parameters</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">Import</button>
          <button className="btn btn-secondary btn-sm">Export</button>
          <button className="btn btn-primary btn-sm">Add Product</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Products', value: products.length, color: '#1D4ED8' },
          { label: 'Tablet Forms', value: products.filter(p => p.form === 'Tablet').length, color: '#7C3AED' },
          { label: 'Capsule Forms', value: products.filter(p => p.form === 'Capsule').length, color: '#0284C7' },
          { label: 'Active Products', value: products.filter(p => p.active).length, color: '#059669' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Product Code</th>
              <th>Product Name</th>
              <th>Type</th>
              <th>Form</th>
              <th>Pack Type</th>
              <th>Pack Size</th>
              <th style={{ textAlign: 'right' }}>Batch (Kg)</th>
              <th style={{ textAlign: 'right' }}>Batch (Units)</th>
              <th style={{ textAlign: 'right' }}>Batch (Packs)</th>
              <th>Pack Style</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={`p-${i}`} style={{ cursor: 'pointer' }} onClick={() => setSelectedProduct(p)}>
                <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{p.code}</span></td>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td><span className="badge badge-info">{p.type}</span></td>
                <td>{p.form}</td>
                <td>{p.packType}</td>
                <td style={{ textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{p.packSize}</td>
                <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{(Number(p.batchSizeKg) || 0).toLocaleString()}</td>
                <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{(Number(p.batchSizeUnits) || 0).toLocaleString()}</td>
                <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{(Number(p.batchSizePacks) || 0).toLocaleString()}</td>
                <td style={{ fontSize: 12 }}>{p.packStyle}</td>
                <td><span className={`badge ${p.active ? 'badge-success' : 'badge-neutral'}`}>{p.active ? 'Active' : 'Inactive'}</span></td>
                <td onClick={e => e.stopPropagation()}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setSelectedProduct(p)}>View</button>
                    <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={e => { e.stopPropagation(); setEditIdx(i); }}>Edit</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editIdx !== null && (
        <EditModal
          title={`Edit Product — ${products[editIdx]?.code}`}
          fields={[
            { key: 'code', label: 'Product Code', readonly: true },
            { key: 'name', label: 'Product Name' },
            { key: 'type', label: 'Type', type: 'select', options: ['Finished Product','Semi-Finished','WIP'] },
            { key: 'form', label: 'Form', type: 'select', options: ['Tablet','Capsule','Syrup','Injection','Cream','Ointment','Powder','Other'] },
            { key: 'packType', label: 'Pack Type' },
            { key: 'packSize', label: 'Pack Size', type: 'number' },
            { key: 'count', label: 'Count', type: 'number' },
            { key: 'batchSizeKg', label: 'Batch Size (Kg)', type: 'number' },
            { key: 'batchSizeUnits', label: 'Batch Size (Units)', type: 'number' },
            { key: 'batchSizePacks', label: 'Batch Size (Packs)', type: 'number' },
            { key: 'packStyle', label: 'Pack Style' },
            { key: 'active', label: 'Status', type: 'boolean' },
          ] as FieldDef[]}
          initialValues={products[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('products', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}

      {selectedProduct && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setSelectedProduct(null)}>
          <div style={{ background: 'white', borderRadius: 12, width: '100%', maxWidth: 580, maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', margin: 0 }}>{selectedProduct.name}</h2>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#1D4ED8' }}>{selectedProduct.code}</span>
              </div>
              <button onClick={() => setSelectedProduct(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div style={{ padding: '20px 24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                {[
                  ['Product Code', selectedProduct.code],
                  ['Product Name', selectedProduct.name],
                  ['Product Type', selectedProduct.type],
                  ['Form', selectedProduct.form],
                  ['Pack Type', selectedProduct.packType],
                  ['Pack Size', (selectedProduct.packSize ?? 0).toString()],
                  ['Count', (selectedProduct.count ?? 0).toString()],
                  ['Batch Size (Kg)', (Number(selectedProduct.batchSizeKg) || 0).toString()],
                  ['Batch Size (Units)', (Number(selectedProduct.batchSizeUnits) || 0).toLocaleString()],
                  ['Batch Size (Packs)', (Number(selectedProduct.batchSizePacks) || 0).toLocaleString()],
                  ['Pack Style', selectedProduct.packStyle],
                  ['Status', selectedProduct.active ? 'Active' : 'Inactive'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <label className="form-label">{label}</label>
                    <input className="form-input" value={value} readOnly style={{ background: '#F8FAFC', fontSize: 12.5 }} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
                <button className="btn btn-primary">Edit Product</button>
                <button className="btn btn-secondary" onClick={() => onNavigate('material-planning')}>View Material Plan</button>
                <button className="btn btn-secondary" onClick={() => setSelectedProduct(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
