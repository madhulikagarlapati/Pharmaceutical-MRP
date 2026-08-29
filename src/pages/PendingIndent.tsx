import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

export default function PendingIndent({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const indents = data.indents;
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [viewItem, setViewItem] = useState<typeof indents[0] | null>(null);
  const overdue = indents.filter(i => i.status === 'overdue').length;
  const pending = indents.filter(i => i.status === 'pending').length;
  const submitted = indents.filter(i => i.status === 'submitted').length;

  const months = ['Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'];

  function getMonthStatus(requiredDate: string) {
    const d = new Date(requiredDate);
    const now = new Date('2026-08-29');
    const diffMs = d.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays < 0) return 'overdue';
    if (diffDays <= 30) return 'warning';
    if (diffDays <= 60) return 'monitoring';
    return 'success';
  }

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Pending Indent Dashboard</h1>
          <p className="page-subtitle">Month-wise indent tracking and escalation monitoring</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('indent')}>New Indent</button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Total Pending', value: indents.filter(i => i.status !== 'approved').length, color: '#1D4ED8' },
          { label: 'Overdue', value: overdue, color: '#DC2626' },
          { label: 'Due This Month', value: indents.filter(i => getMonthStatus(i.requiredDate || '') === 'warning').length, color: '#EA580C' },
          { label: 'Due Next Month', value: indents.filter(i => getMonthStatus(i.requiredDate || '') === 'monitoring').length, color: '#CA8A04' },
          { label: 'Future Planned', value: indents.filter(i => getMonthStatus(i.requiredDate || '') === 'success').length, color: '#059669' },
          { label: 'Critical Indents', value: indents.filter(i => i.priority === 'High' && i.status !== 'approved').length, color: '#DC2626' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Month-wise timeline */}
      <div className="card" style={{ padding: 16, marginBottom: 14 }}>
        <div className="section-header"><span className="section-title">Month-wise Planning Timeline</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {months.map((month, mi) => {
            const monthIndents = indents.filter(i => {
              const d = new Date(i.requiredDate || '');
              const m = ['Aug', 'Sep', 'Oct', 'Nov'][mi];
              return i.requiredDate?.includes(`2026-0${8 + mi}`) || i.requiredDate?.includes(`2026-1${mi - 2 < 0 ? '' : mi - 2}`);
            });
            const colors = ['#FEF2F2','#FFF7ED','#FEFCE8','#F0FDF4'];
            const borderColors = ['#FCA5A5','#FED7AA','#FEF08A','#BBF7D0'];
            const labels = ['🔴 Overdue','🟠 Due Soon','🟡 Next Month','🟢 Planned'];
            return (
              <div key={month} style={{ border: `2px solid ${borderColors[mi]}`, borderRadius: 10, padding: 14, background: colors[mi] }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{month}</div>
                  <span style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B' }}>{labels[mi]}</span>
                </div>
                {indents.slice(mi, mi + 2).map((ind, si) => (
                  <div key={`${mi}-${si}`} style={{ background: 'white', borderRadius: 7, padding: '8px 10px', marginBottom: 6, border: '1px solid #E2E8F0', cursor: 'pointer' }} onClick={() => onNavigate('indent')}>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, fontWeight: 700, color: '#1D4ED8', marginBottom: 2 }}>{ind.indentNo}</div>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: '#1E293B' }}>{ind.materialName}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                      <span style={{ fontSize: 11, color: '#64748B' }}>{ind.department}</span>
                      <span className={`badge ${ind.priority === 'High' ? 'badge-critical' : 'badge-neutral'}`} style={{ fontSize: 10 }}>{ind.priority}</span>
                    </div>
                  </div>
                ))}
                {monthIndents.length === 0 && (
                  <div style={{ fontSize: 12, color: '#94A3B8', textAlign: 'center', padding: '10px 0' }}>No indents this month</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9' }}>
          <div className="filter-bar">
            <input className="form-input" placeholder="Search indent, material, department..." style={{ fontSize: 12.5, maxWidth: 280 }} />
            <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
              <option>All Statuses</option>
              <option>Overdue</option>
              <option>Pending</option>
              <option>Submitted</option>
            </select>
            <select className="form-input form-select" style={{ width: 130, fontSize: 12.5 }}>
              <option>All Departments</option>
              <option>Production</option>
              <option>Formulation</option>
            </select>
          </div>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Indent No.</th>
              <th>Req Date</th>
              <th>Dept</th>
              <th>Product</th>
              <th>Material</th>
              <th style={{ textAlign: 'right' }}>Qty</th>
              <th>Required Date</th>
              <th>Supplier</th>
              <th>Expected Delivery</th>
              <th style={{ textAlign: 'right' }}>Aging</th>
              <th>Responsible</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {indents.filter(i => i.status !== 'approved').map((row, ri) => {
              const ms = getMonthStatus(row.requiredDate || '');
              const statusBadge = { overdue: 'badge-critical', warning: 'badge-warning', monitoring: 'badge-monitoring', success: 'badge-success' }[ms];
              const statusLabel = { overdue: 'Overdue', warning: 'Due Soon', monitoring: 'Due Next Month', success: 'On Track' }[ms];
              const realIdx = indents.indexOf(row);
              return (
                <tr key={`row-${ri}`} style={{ cursor: 'pointer', background: row.status === 'overdue' ? '#FFFAFA' : 'white' }} onClick={() => onNavigate('indent')}>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{row.indentNo}</span></td>
                  <td style={{ fontSize: 12, color: '#64748B' }}>{row.requestDate}</td>
                  <td>{row.department}</td>
                  <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>{row.product.split(' ').slice(0,3).join(' ')}</td>
                  <td style={{ fontWeight: 500 }}>{row.materialName}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.reqQty}</td>
                  <td style={{ fontSize: 12, fontWeight: ms === 'overdue' ? 700 : 400, color: ms === 'overdue' ? '#DC2626' : '#475569' }}>{row.requiredDate}</td>
                  <td style={{ fontSize: 12 }}>{row.supplier}</td>
                  <td style={{ fontSize: 12, color: '#475569' }}>{row.expectedDelivery || '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: row.aging > 45 ? '#DC2626' : row.aging > 20 ? '#EA580C' : '#64748B' }}>{row.aging}d</span>
                  </td>
                  <td style={{ fontSize: 12 }}>{row.responsiblePerson}</td>
                  <td><span className={`badge ${statusBadge}`}>{statusLabel}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                      <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11 }} onClick={e => { e.stopPropagation(); setViewItem(row); }}>View</button>
                      <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11 }} onClick={e => { e.stopPropagation(); setEditIdx(realIdx); }}>Edit</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {viewItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setViewItem(null)}>
          <div style={{ background: 'white', borderRadius: 14, width: '100%', maxWidth: 600, maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1120', margin: 0 }}>Indent Detail — {viewItem.indentNo}</h2>
              <button onClick={() => setViewItem(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {([['Indent No', viewItem.indentNo],['Department', viewItem.department],['Material Code', viewItem.materialCode],['Material Name', viewItem.materialName],['Material Type', viewItem.materialType],['Required Qty', String(viewItem.reqQty)],['Available Stock', String(viewItem.availableStock)],['Buffer Qty', String(viewItem.bufferQty)],['MOQ', String(viewItem.moq)],['Proposed Order Qty', String(viewItem.proposedOrderQty)],['Supplier', viewItem.supplier],['Priority', viewItem.priority],['Status', viewItem.status],['Request Date', viewItem.requestDate],['Required Date', viewItem.requiredDate],['Remarks', viewItem.remarks]] as [string, string][]).map(([label, value]) => (
                <div key={label} style={{ gridColumn: label === 'Remarks' ? 'span 2' : 'auto' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', marginBottom: 3, textTransform: 'uppercase' }}>{label}</div>
                  <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500, padding: '6px 10px', background: '#F8FAFC', borderRadius: 6, border: '1px solid #E2E8F0' }}>{value || '—'}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditIdx(indents.indexOf(viewItem)); setViewItem(null); }}>Edit This Indent</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {editIdx !== null && (
        <EditModal
          title={`Edit Indent — ${indents[editIdx]?.indentNo}`}
          fields={[
            { key: 'indentNo', label: 'Indent No.', readonly: true },
            { key: 'department', label: 'Department' },
            { key: 'materialCode', label: 'Material Code' },
            { key: 'materialName', label: 'Material Name' },
            { key: 'materialType', label: 'Material Type', type: 'select', options: ['API','Excipient','Primary Packaging','Secondary Packaging'] },
            { key: 'reqQty', label: 'Required Qty', type: 'number' },
            { key: 'availableStock', label: 'Available Stock', type: 'number' },
            { key: 'bufferQty', label: 'Buffer Qty', type: 'number' },
            { key: 'proposedOrderQty', label: 'Proposed Order Qty', type: 'number' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'priority', label: 'Priority', type: 'select', options: ['High','Medium','Low'] },
            { key: 'status', label: 'Status', type: 'select', options: ['draft','pending','submitted','approved','overdue'] },
            { key: 'requiredDate', label: 'Required Date', type: 'date' },
            { key: 'remarks', label: 'Remarks', span: 2 },
          ]}
          initialValues={indents[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('indents', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
