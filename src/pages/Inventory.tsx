import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

export default function Inventory({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const materials = data.materials;
  const [editIdx, setEditIdx] = useState<number | null>(null);
  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Inventory / Stock</h1>
          <p className="page-subtitle">Real-time stock levels across all materials and warehouses</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">Export Excel</button>
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('batch-stock')}>Batch View</button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Total Materials in Stock', value: materials.length, color: '#1D4ED8' },
          { label: 'Total Inventory Value', value: '₹4.2 Cr', color: '#059669' },
          { label: 'Materials in Shortage', value: materials.filter(m => m.presentStock < m.minStock).length, color: '#DC2626' },
          { label: 'Excess Stock Items', value: materials.filter(m => m.presentStock > m.reqQty * 1.5).length, color: '#D97706' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9' }}>
          <div className="filter-bar">
            <input className="form-input" placeholder="Search material..." style={{ fontSize: 12.5, maxWidth: 280 }} />
            <select className="form-input form-select" style={{ width: 160, fontSize: 12.5 }}>
              <option>All Material Types</option>
              <option>API</option>
              <option>Excipient</option>
              <option>Primary Packaging</option>
              <option>Secondary Packaging</option>
            </select>
            <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
              <option>All Warehouses</option>
              <option>WH-01</option>
              <option>WH-02</option>
              <option>WH-03</option>
            </select>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Material Code</th>
                <th>Material Name</th>
                <th>Type</th>
                <th>UOM</th>
                <th style={{ textAlign: 'right' }}>Present Stock</th>
                <th style={{ textAlign: 'right' }}>Required Qty</th>
                <th style={{ textAlign: 'right' }}>Min Stock</th>
                <th style={{ textAlign: 'right' }}>Reorder Level</th>
                <th>Supplier</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((m, i) => {
                const isShort = m.presentStock < m.minStock;
                const isExcess = m.presentStock > m.reqQty * 1.5;
                const statusLabel = isShort ? 'Short' : isExcess ? 'Excess' : m.presentStock <= m.reorderLevel ? 'Reorder' : 'Healthy';
                const statusBadge = isShort ? 'badge-critical' : isExcess ? 'badge-warning' : m.presentStock <= m.reorderLevel ? 'badge-monitoring' : 'badge-success';
                return (
                  <tr key={`m-${i}`} style={{ background: isShort ? '#FFFAFA' : isExcess ? '#FFFBF5' : 'white', cursor: 'pointer' }}>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{m.code}</span></td>
                    <td style={{ fontWeight: 500 }}>{m.name}</td>
                    <td><span className="badge badge-info">{m.type}</span></td>
                    <td>{m.uom}</td>
                    <td style={{ textAlign: 'right' }}>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: isShort ? '#DC2626' : '#0F172A' }}>{m.presentStock.toLocaleString()}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.reqQty.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.minStock.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.reorderLevel.toLocaleString()}</td>
                    <td style={{ fontSize: 12 }}>{m.supplier}</td>
                    <td><span className={`badge ${statusBadge}`}>{statusLabel}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => onNavigate('batch-stock')}>Batches</button>
                        {isShort && <button className="btn btn-primary btn-sm" style={{ fontSize: 11 }} onClick={() => onNavigate('indent')}>Indent</button>}
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setEditIdx(i)}>Edit</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {editIdx !== null && (
        <EditModal
          title={`Edit Inventory — ${materials[editIdx]?.code}`}
          fields={[
            { key: 'code', label: 'Material Code', readonly: true },
            { key: 'name', label: 'Material Name', readonly: true },
            { key: 'presentStock', label: 'Present Stock', type: 'number' },
            { key: 'reqQty', label: 'Required Qty', type: 'number' },
            { key: 'minStock', label: 'Min Stock Level', type: 'number' },
            { key: 'reorderLevel', label: 'Reorder Level', type: 'number' },
            { key: 'safetyStock', label: 'Safety Stock', type: 'number' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'uom', label: 'UOM' },
            { key: 'status', label: 'Status', type: 'select', options: ['sufficient','critical','warning','monitoring'] },
          ]}
          initialValues={materials[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('materials', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
