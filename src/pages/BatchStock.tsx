import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import type { Batch } from '../data/store';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

const statusConfig: Record<string, { badge: string; label: string }> = {
  approved: { badge: 'badge-success', label: 'Approved' },
  consumed: { badge: 'badge-neutral', label: 'Consumed' },
  'near-expiry': { badge: 'badge-warning', label: 'Near-Expiry' },
  expired: { badge: 'badge-critical', label: 'Expired' },
  'under-test': { badge: 'badge-monitoring', label: 'Under Test' },
};

export default function BatchStock({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const batches = data.batches;
  const [traceModal, setTraceModal] = useState<Batch | null>(null);
  const [editIdx, setEditIdx] = useState<number | null>(null);

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Batch-Wise Stock & GRN Traceability</h1>
          <p className="page-subtitle">Complete batch inventory with end-to-end GRN traceability</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">Export Excel</button>
          <button className="btn btn-secondary btn-sm">Export PDF</button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '10px 14px', marginBottom: 14 }}>
        <div className="filter-bar">
          <input className="form-input" placeholder="Search by material, batch no., GRN, AR number..." style={{ fontSize: 12.5, maxWidth: 320 }} />
          <select className="form-input form-select" style={{ width: 150, fontSize: 12.5 }}>
            <option>All Material Types</option>
            <option>API</option>
            <option>Excipient</option>
            <option>Primary Packaging</option>
          </select>
          <select className="form-input form-select" style={{ width: 130, fontSize: 12.5 }}>
            <option>All Warehouses</option>
            <option>WH-01</option>
            <option>WH-02</option>
            <option>WH-03</option>
          </select>
          <select className="form-input form-select" style={{ width: 130, fontSize: 12.5 }}>
            <option>All Statuses</option>
            <option>Approved</option>
            <option>Near-Expiry</option>
            <option>Expired</option>
          </select>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#94A3B8' }}>{batches.length} batches</span>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ minWidth: 1400 }}>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 2, background: '#F8FAFC' }}>Material Code</th>
                <th style={{ minWidth: 180 }}>Material Name</th>
                <th>Batch No.</th>
                <th>AR No.</th>
                <th style={{ textAlign: 'right' }}>Qty Rcvd</th>
                <th style={{ textAlign: 'right' }}>Present Stock</th>
                <th>UOM</th>
                <th>Mfg Date</th>
                <th>Expiry Date</th>
                <th>Receipt Date</th>
                <th>GRN No.</th>
                <th>PO No.</th>
                <th>Warehouse</th>
                <th>Location</th>
                <th>Supplier</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b, i) => {
                const s = statusConfig[b.status] || { badge: 'badge-neutral', label: b.status };
                return (
                  <tr key={i} style={{ background: b.status === 'near-expiry' ? '#FFFBF5' : b.status === 'expired' ? '#FFFAFA' : 'white' }}>
                    <td style={{ position: 'sticky', left: 0, background: b.status === 'near-expiry' ? '#FFFBF5' : b.status === 'expired' ? '#FFFAFA' : 'white' }}>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{b.materialCode}</span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{b.materialName}</td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5 }}>{b.batchNo}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, color: '#7C3AED' }}>{b.arNo}</span></td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{b.qtyReceived.toLocaleString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: b.presentStock === 0 ? '#94A3B8' : '#0F172A' }}>{b.presentStock.toLocaleString()}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>{b.uom}</td>
                    <td style={{ fontSize: 12, color: '#64748B' }}>{b.mfgDate}</td>
                    <td style={{ fontSize: 12, fontWeight: b.daysToExpiry <= 90 ? 700 : 400, color: b.daysToExpiry <= 0 ? '#DC2626' : b.daysToExpiry <= 90 ? '#EA580C' : '#1E293B' }}>{b.expDate}</td>
                    <td style={{ fontSize: 12, color: '#64748B' }}>{b.receiptDate}</td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, color: '#059669' }}>{b.grnNo}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, color: '#0284C7' }}>{b.poNo}</span></td>
                    <td>{b.warehouse}</td>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5 }}>{b.location}</td>
                    <td style={{ fontSize: 12 }}>{b.supplier}</td>
                    <td><span className={`badge ${s.badge}`}>{s.label}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setTraceModal(b)}>
                          Traceability
                        </button>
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
          title={`Edit Batch — ${batches[editIdx]?.batchNo}`}
          fields={[
            { key: 'materialCode', label: 'Material Code', readonly: true },
            { key: 'batchNo', label: 'Batch No.', readonly: true },
            { key: 'arNo', label: 'AR No.' },
            { key: 'qtyReceived', label: 'Qty Received', type: 'number' },
            { key: 'presentStock', label: 'Present Stock', type: 'number' },
            { key: 'uom', label: 'UOM' },
            { key: 'mfgDate', label: 'Mfg Date', type: 'date' },
            { key: 'expDate', label: 'Expiry Date', type: 'date' },
            { key: 'receiptDate', label: 'Receipt Date', type: 'date' },
            { key: 'grnNo', label: 'GRN No.' },
            { key: 'poNo', label: 'PO No.' },
            { key: 'warehouse', label: 'Warehouse' },
            { key: 'location', label: 'Location' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'status', label: 'Status', type: 'select', options: ['approved','consumed','near-expiry','expired','under-test'] },
          ]}
          initialValues={batches[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('batches', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
      {/* Traceability Modal */}
      {traceModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setTraceModal(null)}>
          <div style={{ background: 'white', borderRadius: 12, width: '100%', maxWidth: 560, boxShadow: '0 24px 48px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', margin: 0 }}>Batch Traceability</h2>
                <p style={{ fontSize: 12.5, color: '#64748B', margin: '3px 0 0' }}>{traceModal.materialName} · {traceModal.batchNo}</p>
              </div>
              <button onClick={() => setTraceModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div style={{ padding: '24px' }}>
              {[
                { label: 'Purchase Order', value: traceModal.poNo, icon: '📋', color: '#0284C7', detail: `Supplier: ${traceModal.supplier}` },
                { label: 'Supplier', value: traceModal.supplier, icon: '🏭', color: '#7C3AED', detail: `Manufacturer: ${traceModal.manufacturer}` },
                { label: 'GRN', value: traceModal.grnNo, icon: '📥', color: '#059669', detail: `Received: ${traceModal.receiptDate} · Qty: ${traceModal.qtyReceived} ${traceModal.uom}` },
                { label: 'Material Batch', value: traceModal.batchNo, icon: '🧪', color: '#1D4ED8', detail: `AR No: ${traceModal.arNo} · Mfg: ${traceModal.mfgDate} · Exp: ${traceModal.expDate}` },
                { label: 'Warehouse / Location', value: `${traceModal.warehouse} — ${traceModal.location}`, icon: '🏬', color: '#D97706', detail: 'Storage: As per SOP' },
                { label: 'Material Consumption', value: `${traceModal.qtyReceived - traceModal.presentStock} ${traceModal.uom} consumed`, icon: '⚗️', color: '#EA580C', detail: `In production batches` },
                { label: 'Remaining Stock', value: `${traceModal.presentStock} ${traceModal.uom}`, icon: '📦', color: traceModal.presentStock === 0 ? '#94A3B8' : '#16A34A', detail: traceModal.presentStock === 0 ? 'Fully consumed' : 'Available for use' },
              ].map((step, i, arr) => (
                <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: `${step.color}18`, border: `2px solid ${step.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{step.icon}</div>
                    {i < arr.length - 1 && <div style={{ width: 2, height: 28, background: '#E2E8F0', margin: '3px 0' }} />}
                  </div>
                  <div style={{ flex: 1, paddingBottom: i < arr.length - 1 ? 4 : 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{step.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: step.color, fontFamily: 'JetBrains Mono, monospace', marginTop: 1 }}>{step.value}</div>
                    <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 1 }}>{step.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
