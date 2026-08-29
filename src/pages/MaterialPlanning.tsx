import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import type { MaterialPlanningRow } from '../data/store';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = { critical: 'badge-critical', warning: 'badge-warning', monitoring: 'badge-monitoring', success: 'badge-success' };
  const labels: Record<string, string> = { critical: 'Critical', warning: 'Warning', monitoring: 'Monitor', success: 'Sufficient' };
  return <span className={`badge ${map[status] || 'badge-neutral'}`}>{labels[status] || status}</span>;
}

function StockCell({ value, status }: { value: number; status: string }) {
  const bg = { critical: '#FEF2F2', warning: '#FFF7ED', monitoring: '#FEFCE8', success: '#F0FDF4' }[status] || 'transparent';
  const color = { critical: '#DC2626', warning: '#EA580C', monitoring: '#CA8A04', success: '#16A34A' }[status] || '#1E293B';
  return (
    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: bg, color, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600 }}>
      {value >= 0 ? value : value}
    </span>
  );
}

export default function MaterialPlanning({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const materialPlanningData = data.materialPlanningData;
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailRow, setDetailRow] = useState<MaterialPlanningRow | null>(null);
  const [editIdx, setEditIdx] = useState<number | null>(null);

  const filtered = materialPlanningData.filter(r =>
    (typeFilter === 'All' || r.materialType === typeFilter) &&
    (statusFilter === 'All' || r.status === statusFilter) &&
    (r.materialName.toLowerCase().includes(search.toLowerCase()) || r.product.toLowerCase().includes(search.toLowerCase()) || r.materialCode.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ padding: '20px 24px' }}>
      <div className="page-header" style={{ padding: 0, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <h1 className="page-title">Material Planning</h1>
            <p className="page-subtitle">4-month requirement planning for all products and materials</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <RefreshButton onClick={refresh} />
            <button className="btn btn-secondary btn-sm">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="7,10 12,15 17,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              Export Excel
            </button>
            <button className="btn btn-secondary btn-sm">Export PDF</button>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('indent')}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
              Raise Indent
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Requirements', value: '5', color: '#1D4ED8' },
          { label: 'Sufficient', value: '1', color: '#22C55E' },
          { label: 'Monitoring', value: '1', color: '#EAB308' },
          { label: 'Warning', value: '1', color: '#F97316' },
          { label: 'Critical', value: '2', color: '#EF4444' },
        ].map(k => (
          <div key={k.label} className="card" style={{ padding: '12px 14px', borderLeft: `3px solid ${k.color}` }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '10px 14px', marginBottom: 12 }}>
        <div className="filter-bar">
          <div style={{ position: 'relative', flex: 1, maxWidth: 280 }}>
            <svg style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            <input className="form-input" placeholder="Search material, product..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 30, fontSize: 12.5 }} />
          </div>
          <select className="form-input form-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ width: 160, fontSize: 12.5 }}>
            <option value="All">All Material Types</option>
            <option>API</option>
            <option>Excipient</option>
            <option>Primary Packaging</option>
            <option>Secondary Packaging</option>
          </select>
          <select className="form-input form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 140, fontSize: 12.5 }}>
            <option value="All">All Statuses</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="monitoring">Monitoring</option>
            <option value="success">Sufficient</option>
          </select>
          <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setTypeFilter('All'); setStatusFilter('All'); }}>Clear</button>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#94A3B8' }}>{filtered.length} rows</span>
        </div>
      </div>

      {/* Color legend */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 10, padding: '0 2px' }}>
        {[['#FEF2F2','#DC2626','Shortage / Critical'],['#FFF7ED','#EA580C','Warning'],['#FEFCE8','#CA8A04','Monitoring'],['#F0FDF4','#16A34A','Sufficient'],['#EFF6FF','#2563EB','Informational']].map(([bg,c,l]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, background: bg, border: `1px solid ${c}`, display: 'inline-block' }} />
            <span style={{ fontSize: 11, color: '#64748B' }}>{l}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ minWidth: 1400 }}>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 2, background: '#F8FAFC', minWidth: 180 }}>Product</th>
                <th style={{ position: 'sticky', left: 180, zIndex: 2, background: '#F8FAFC', minWidth: 80 }}>Mat. Code</th>
                <th style={{ minWidth: 180 }}>Material Name</th>
                <th>Type</th>
                <th style={{ background: '#EFF6FF' }}>Req Qty</th>
                <th style={{ background: '#EFF6FF' }}>Buffer</th>
                <th style={{ background: '#EFF6FF', borderLeft: '2px solid #BFDBFE' }}>M1</th>
                <th style={{ background: '#EFF6FF' }}>M2</th>
                <th style={{ background: '#EFF6FF' }}>M3</th>
                <th style={{ background: '#EFF6FF' }}>M4</th>
                <th style={{ background: '#EFF6FF' }}>Total</th>
                <th style={{ background: '#F0FDF4', borderLeft: '2px solid #BBF7D0' }}>Stock</th>
                <th style={{ background: '#F0FDF4' }}>M1 Left</th>
                <th style={{ background: '#F0FDF4' }}>M2 Left</th>
                <th style={{ background: '#F0FDF4' }}>M3 Left</th>
                <th style={{ background: '#F0FDF4' }}>M4 Left</th>
                <th style={{ background: '#F0FDF4' }}>Excess/Short</th>
                <th style={{ background: '#F0FDF4' }}>Sufficient For</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={i} style={{ cursor: 'pointer' }} onClick={() => setDetailRow(row)}>
                  <td style={{ position: 'sticky', left: 0, background: 'white', fontWeight: 600, color: '#0F172A', minWidth: 180 }}>{row.product.split(' ').slice(0, 3).join(' ')}</td>
                  <td style={{ position: 'sticky', left: 180, background: 'white', minWidth: 80 }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, color: '#1D4ED8', fontWeight: 600 }}>{row.materialCode}</span>
                  </td>
                  <td style={{ fontWeight: 500, color: '#1E293B' }}>{row.materialName}</td>
                  <td><span className="badge badge-info">{row.materialType}</span></td>
                  <td style={{ background: '#F8FAFC', textAlign: 'right' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.reqQty}</span>
                  </td>
                  <td style={{ background: '#F8FAFC', textAlign: 'right' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.bufferQty}</span>
                  </td>
                  <td style={{ background: '#F0F9FF', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m1}</td>
                  <td style={{ background: '#F0F9FF', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m2}</td>
                  <td style={{ background: '#F0F9FF', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m3}</td>
                  <td style={{ background: '#F0F9FF', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m4}</td>
                  <td style={{ background: '#F0F9FF', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600 }}>{row.total}</td>
                  <td style={{ background: '#F0FDF4', textAlign: 'right' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600 }}>{row.presentStock}</span>
                  </td>
                  <td style={{ background: '#F0FDF4', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m1StockLeft}</td>
                  <td style={{ background: '#F0FDF4', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m2StockLeft}</td>
                  <td style={{ background: '#F0FDF4', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m3StockLeft}</td>
                  <td style={{ background: '#F0FDF4', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.m4StockLeft}</td>
                  <td><StockCell value={row.excessShort} status={row.status} /></td>
                  <td style={{ fontSize: 12, color: '#475569' }}>{row.stockSufficientFor}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={e => { e.stopPropagation(); setDetailRow(row); }}>View</button>
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={e => { e.stopPropagation(); setEditIdx(materialPlanningData.indexOf(row)); }}>Edit</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drill-down Modal */}
      {detailRow && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setDetailRow(null)}>
          <div style={{ background: 'white', borderRadius: 12, width: '100%', maxWidth: 640, maxHeight: '80vh', overflow: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, fontWeight: 700, color: '#1D4ED8' }}>{detailRow.materialCode}</span>
                  <StatusBadge status={detailRow.status} />
                </div>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', margin: 0 }}>{detailRow.materialName}</h2>
                <p style={{ fontSize: 12.5, color: '#64748B', margin: '3px 0 0' }}>{detailRow.product}</p>
              </div>
              <button onClick={() => setDetailRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: 4 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div style={{ padding: '20px 24px' }}>
              {/* Stock vs Requirement visual */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>Stock vs Requirement</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                  {[
                    { label: 'Present Stock', value: detailRow.presentStock, color: '#1D4ED8' },
                    { label: 'Total Required', value: detailRow.totalReq, color: '#7C3AED' },
                    { label: 'Excess / Short', value: detailRow.excessShort, color: detailRow.excessShort < 0 ? '#DC2626' : '#16A34A' },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: 'center', padding: 14, background: '#F8FAFC', borderRadius: 8 }}>
                      <div style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
                      <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, padding: '10px 14px', background: detailRow.excessShort < 0 ? '#FEF2F2' : '#F0FDF4', borderRadius: 8, fontSize: 12.5 }}>
                  {detailRow.excessShort < 0
                    ? <span style={{ color: '#DC2626', fontWeight: 600 }}>⚠ Shortage of {Math.abs(detailRow.excessShort)} units. Indent required immediately.</span>
                    : <span style={{ color: '#16A34A', fontWeight: 600 }}>✓ Stock sufficient. Excess {detailRow.excessShort} units available.</span>
                  }
                </div>
              </div>
              {/* Monthly breakdown */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>Monthly Breakdown</div>
                <table className="data-table">
                  <thead>
                    <tr><th>Month</th><th>Batches</th><th>Req/SKU</th><th>Total Req</th><th>Stock Left</th></tr>
                  </thead>
                  <tbody>
                    {[
                      { month: 'M1 (Sep)', batches: detailRow.m1, req: detailRow.m1Req, total: detailRow.m1Total, left: detailRow.m1StockLeft },
                      { month: 'M2 (Oct)', batches: detailRow.m2, req: detailRow.m2Req, total: detailRow.m2Total, left: detailRow.m2StockLeft },
                      { month: 'M3 (Nov)', batches: detailRow.m3, req: detailRow.m3Req, total: detailRow.m3Total, left: detailRow.m3StockLeft },
                      { month: 'M4 (Dec)', batches: detailRow.m4, req: detailRow.m4Req, total: detailRow.m4Total, left: detailRow.m4StockLeft },
                    ].map(m => (
                      <tr key={m.month}>
                        <td>{m.month}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'JetBrains Mono, monospace' }}>{m.batches}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>{m.req}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{m.total}</td>
                        <td style={{ textAlign: 'right' }}>
                          <span style={{ fontFamily: 'JetBrains Mono, monospace', color: m.left <= 0 ? '#DC2626' : '#16A34A', fontWeight: 600 }}>{m.left}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
                <button className="btn btn-primary" onClick={() => { setDetailRow(null); onNavigate('indent'); }}>Raise Indent</button>
                <button className="btn btn-secondary" onClick={() => setDetailRow(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editIdx !== null && (
        <EditModal
          title={`Edit Planning Row — ${materialPlanningData[editIdx]?.materialCode}`}
          fields={[
            { key: 'materialCode', label: 'Material Code', readonly: true },
            { key: 'materialName', label: 'Material Name', readonly: true },
            { key: 'materialType', label: 'Material Type', type: 'select', options: ['API','Excipient','Primary Packaging','Secondary Packaging'] },
            { key: 'reqQty', label: 'Required Qty', type: 'number' },
            { key: 'bufferQty', label: 'Buffer Qty', type: 'number' },
            { key: 'presentStock', label: 'Present Stock', type: 'number' },
            { key: 'excessShort', label: 'Excess / Short', type: 'number' },
            { key: 'stockSufficientFor', label: 'Stock Sufficient For' },
            { key: 'status', label: 'Status', type: 'select', options: ['critical','warning','monitoring','success'] },
          ]}
          initialValues={materialPlanningData[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('materialPlanningData', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
