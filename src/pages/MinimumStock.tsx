import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import type { Material } from '../data/store';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

function getStatus(m: Material) {
  if (m.presentStock <= m.minStock * 0.5) return 'critical';
  if (m.presentStock <= m.minStock) return 'warning';
  if (m.presentStock <= m.reorderLevel) return 'monitoring';
  return 'success';
}

const statusConfig = {
  critical: { label: 'Critical', badge: 'badge-critical', dot: 'dot-critical' },
  warning: { label: 'Below Min', badge: 'badge-warning', dot: 'dot-warning' },
  monitoring: { label: 'Monitoring', badge: 'badge-monitoring', dot: 'dot-monitoring' },
  success: { label: 'Healthy', badge: 'badge-success', dot: 'dot-success' },
};

export default function MinimumStock({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const materials = data.materials;
  const withStatus = materials.map(m => ({ ...m, status: getStatus(m) }));
  const critical = withStatus.filter(m => m.status === 'critical').length;
  const warning = withStatus.filter(m => m.status === 'warning').length;
  const monitoring = withStatus.filter(m => m.status === 'monitoring').length;
  const healthy = withStatus.filter(m => m.status === 'success').length;

  const chartData = withStatus.map(m => ({
    name: m.code,
    stock: m.presentStock,
    min: m.minStock,
    reorder: m.reorderLevel,
  }));

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Minimum Stock / Reorder Level Dashboard</h1>
          <p className="page-subtitle">Monitor stock levels and trigger reorder alerts</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">Export Excel</button>
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('indent')}>Raise Indent</button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Below Minimum Level', value: critical + warning, color: '#DC2626', bg: '#FEF2F2', icon: '🔴' },
          { label: 'Critical Stock', value: critical, color: '#DC2626', bg: '#FEF2F2', icon: '🔴' },
          { label: 'Reorder Required', value: monitoring, color: '#EA580C', bg: '#FFF7ED', icon: '🟠' },
          { label: 'At Minimum Level', value: warning, color: '#CA8A04', bg: '#FEFCE8', icon: '🟡' },
          { label: 'Above Minimum Level', value: healthy, color: '#16A34A', bg: '#F0FDF4', icon: '🟢' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>{k.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Stock vs Min vs Reorder chart */}
      <div className="card" style={{ padding: 16, marginBottom: 14 }}>
        <div className="section-header">
          <span className="section-title">Stock vs Minimum Level vs Reorder Level</span>
          <div style={{ display: 'flex', gap: 12 }}>
            {[['Present Stock','#1D4ED8'],['Min Level','#EF4444'],['Reorder Level','#F97316']].map(([l,c]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c as string }} />
                <span style={{ fontSize: 11, color: '#64748B' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData.slice(0, 10)} barSize={14} barGap={2}>
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Bar dataKey="stock" name="Present Stock" fill="#1D4ED8" radius={[3,3,0,0]} />
            <Bar dataKey="min" name="Min Level" fill="#EF4444" radius={[3,3,0,0]} />
            <Bar dataKey="reorder" name="Reorder Level" fill="#F97316" radius={[3,3,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9' }}>
          <div className="filter-bar">
            <input className="form-input" placeholder="Search by material code or name..." style={{ fontSize: 12.5, maxWidth: 280 }} />
            <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
              <option>All Types</option>
              <option>API</option>
              <option>Excipient</option>
              <option>Primary Packaging</option>
              <option>Secondary Packaging</option>
            </select>
            <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
              <option>All Statuses</option>
              <option>Critical</option>
              <option>Below Min</option>
              <option>Monitoring</option>
              <option>Healthy</option>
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
                <th style={{ textAlign: 'right' }}>Present Stock</th>
                <th style={{ textAlign: 'right' }}>Min Stock</th>
                <th style={{ textAlign: 'right' }}>Reorder Level</th>
                <th style={{ textAlign: 'right' }}>Safety Stock</th>
                <th style={{ textAlign: 'right' }}>Shortfall</th>
                <th style={{ textAlign: 'right' }}>Rec. Order Qty</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {withStatus.map((m, i) => {
                const shortfall = m.minStock - m.presentStock;
                const s = statusConfig[m.status as keyof typeof statusConfig];
                return (
                  <tr key={`m-${i}`} style={{ background: m.status === 'critical' ? '#FFFAFA' : m.status === 'warning' ? '#FFFBF5' : 'white' }}>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{m.code}</span></td>
                    <td style={{ fontWeight: 500 }}>{m.name}</td>
                    <td><span className="badge badge-info">{m.type}</span></td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: m.presentStock < m.minStock ? '#DC2626' : '#1E293B' }}>{m.presentStock.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.minStock.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.reorderLevel.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.safetyStock.toLocaleString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      {shortfall > 0
                        ? <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#DC2626', fontWeight: 700 }}>-{shortfall.toLocaleString()}</span>
                        : <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#16A34A' }}>—</span>
                      }
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
                      {shortfall > 0 ? (shortfall + m.moq).toLocaleString() : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className={`dot ${s.dot}`} />
                        <span className={`badge ${s.badge}`}>{s.label}</span>
                      </div>
                    </td>
                    <td>
                      {(m.status === 'critical' || m.status === 'warning') && (
                        <button className="btn btn-primary btn-sm" style={{ fontSize: 11 }} onClick={() => onNavigate('indent')}>Raise Indent</button>
                      )}
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setEditIdx(i)}>Edit</button>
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
          title={`Edit Stock Level — ${withStatus[editIdx]?.code}`}
          fields={[
            { key: 'code', label: 'Material Code', readonly: true },
            { key: 'name', label: 'Material Name', readonly: true },
            { key: 'presentStock', label: 'Present Stock', type: 'number' },
            { key: 'minStock', label: 'Min Stock Level', type: 'number' },
            { key: 'reorderLevel', label: 'Reorder Level', type: 'number' },
            { key: 'safetyStock', label: 'Safety Stock', type: 'number' },
            { key: 'moq', label: 'MOQ', type: 'number' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'leadTime', label: 'Lead Time (Days)', type: 'number' },
          ]}
          initialValues={withStatus[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('materials', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
