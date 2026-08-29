import { useState } from 'react';
import * as XLSX from 'xlsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import EditModal from '../components/EditModal';

interface Props { onNavigate: (page: string) => void; }

interface MOQItem {
  id: string;
  materialCode: string;
  materialName: string;
  materialType: string;
  supplier: string;
  moq: number;
  uom: string;
  currentStock: number;
  reqQty: number;
  exceptionApproved: boolean;
  exceptionQty: number;
  exceptionReason: string;
  exceptionApprover: string;
  status: 'ok' | 'below-moq' | 'exception-approved' | 'pending-approval';
  lastReviewed: string;
  leadTime: number;
}

const initialMOQ: MOQItem[] = [
  { id: 'MOQ-001', materialCode: 'RM-0001', materialName: 'Paracetamol API', materialType: 'API', supplier: 'Granules India Ltd', moq: 500, uom: 'Kg', currentStock: 145, reqQty: 500, exceptionApproved: false, exceptionQty: 0, exceptionReason: '', exceptionApprover: '', status: 'ok', lastReviewed: '2026-08-01', leadTime: 21 },
  { id: 'MOQ-002', materialCode: 'RM-0003', materialName: 'Amoxicillin Trihydrate', materialType: 'API', supplier: 'Aurobindo Pharma', moq: 200, uom: 'Kg', currentStock: 88, reqQty: 180, exceptionApproved: true, exceptionQty: 180, exceptionReason: 'Balance 20 Kg covered by existing stock', exceptionApprover: 'Manish Kumar', status: 'exception-approved', lastReviewed: '2026-08-15', leadTime: 25 },
  { id: 'MOQ-003', materialCode: 'RM-0007', materialName: 'HPMC K4M', materialType: 'Excipient', supplier: 'Ashland', moq: 200, uom: 'Kg', currentStock: 65, reqQty: 150, exceptionApproved: false, exceptionQty: 0, exceptionReason: '', exceptionApprover: '', status: 'pending-approval', lastReviewed: '2026-08-10', leadTime: 20 },
  { id: 'MOQ-004', materialCode: 'PM-0001', materialName: 'HDPE Bottle 250ml White', materialType: 'Primary Packaging', supplier: 'Manjushree Technopack', moq: 10000, uom: 'Nos', currentStock: 3200, reqQty: 10000, exceptionApproved: false, exceptionQty: 0, exceptionReason: '', exceptionApprover: '', status: 'ok', lastReviewed: '2026-08-05', leadTime: 14 },
  { id: 'MOQ-005', materialCode: 'PM-0003', materialName: 'Carton Box 10x10 Strips', materialType: 'Secondary Packaging', supplier: 'ITC Packaging', moq: 50000, uom: 'Nos', currentStock: 28000, reqQty: 35000, exceptionApproved: false, exceptionQty: 0, exceptionReason: '', exceptionApprover: '', status: 'below-moq', lastReviewed: '2026-08-20', leadTime: 10 },
  { id: 'MOQ-006', materialCode: 'RM-0002', materialName: 'Ibuprofen API', materialType: 'API', supplier: 'IOL Chemicals', moq: 300, uom: 'Kg', currentStock: 380, reqQty: 290, exceptionApproved: false, exceptionQty: 0, exceptionReason: '', exceptionApprover: '', status: 'below-moq', lastReviewed: '2026-08-12', leadTime: 18 },
];

const statusMeta: Record<string, { label: string; badgeClass: string }> = {
  'ok': { label: 'OK', badgeClass: 'badge-success' },
  'below-moq': { label: 'Below MOQ', badgeClass: 'badge-warning' },
  'exception-approved': { label: 'Exception Approved', badgeClass: 'badge-info' },
  'pending-approval': { label: 'Pending Approval', badgeClass: 'badge-critical' },
};

export default function MOQ({ onNavigate: _onNavigate }: Props) {
  const [moqList, setMoqList] = useState<MOQItem[]>(initialMOQ);
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [viewItem, setViewItem] = useState<MOQItem | null>(null);
  const [showModal, setShowModal] = useState<MOQItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [exceptionForm, setExceptionForm] = useState({ qty: '', reason: '', approver: '' });
  const [newMOQ, setNewMOQ] = useState({ materialCode: '', materialName: '', materialType: 'API', supplier: '', moq: '', uom: 'Kg', leadTime: '' });
  const [notification, setNotification] = useState('');

  const filtered = moqList.filter(m => {
    if (filterStatus !== 'All' && m.status !== filterStatus) return false;
    if (search && !`${m.materialCode} ${m.materialName} ${m.supplier}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const exceptions = moqList.filter(m => m.status === 'exception-approved' || m.status === 'pending-approval');
  const belowMOQ = moqList.filter(m => m.status === 'below-moq' || m.reqQty < m.moq);

  function showNotif(msg: string) { setNotification(msg); setTimeout(() => setNotification(''), 3000); }

  function approveException(id: string) {
    setMoqList(prev => prev.map(m => m.id === id ? { ...m, exceptionApproved: true, status: 'exception-approved' } : m));
    setShowModal(null);
    showNotif('Exception approved successfully.');
  }

  function submitException() {
    if (!showModal || !exceptionForm.qty || !exceptionForm.reason || !exceptionForm.approver) return;
    setMoqList(prev => prev.map(m => m.id === showModal.id
      ? { ...m, exceptionQty: Number(exceptionForm.qty), exceptionReason: exceptionForm.reason, exceptionApprover: exceptionForm.approver, status: 'pending-approval' }
      : m
    ));
    setShowModal(null);
    setExceptionForm({ qty: '', reason: '', approver: '' });
    showNotif('Exception request submitted for approval.');
  }

  function deleteMOQ(id: string) {
    setMoqList(prev => prev.filter(m => m.id !== id));
    showNotif('MOQ entry removed.');
  }

  function addMOQ() {
    if (!newMOQ.materialCode || !newMOQ.materialName || !newMOQ.moq) return;
    const item: MOQItem = {
      id: `MOQ-${String(moqList.length + 1).padStart(3, '0')}`,
      materialCode: newMOQ.materialCode, materialName: newMOQ.materialName,
      materialType: newMOQ.materialType, supplier: newMOQ.supplier,
      moq: Number(newMOQ.moq), uom: newMOQ.uom, currentStock: 0, reqQty: 0,
      exceptionApproved: false, exceptionQty: 0, exceptionReason: '', exceptionApprover: '',
      status: 'ok', lastReviewed: '2026-08-29', leadTime: Number(newMOQ.leadTime) || 0,
    };
    setMoqList(prev => [...prev, item]);
    setShowAddModal(false);
    setNewMOQ({ materialCode: '', materialName: '', materialType: 'API', supplier: '', moq: '', uom: 'Kg', leadTime: '' });
    showNotif('MOQ entry added successfully.');
  }

  function exportExcel() {
    const rows = filtered.map(m => ({
      'Material Code': m.materialCode, 'Material Name': m.materialName, 'Type': m.materialType,
      'Supplier': m.supplier, 'MOQ': m.moq, 'UOM': m.uom, 'Req Qty': m.reqQty,
      'Current Stock': m.currentStock, 'Status': statusMeta[m.status].label,
      'Exception Qty': m.exceptionQty, 'Exception Reason': m.exceptionReason,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'MOQ');
    XLSX.writeFile(wb, `MOQ_Report_${new Date().toISOString().slice(0,10)}.xlsx`);
  }

  const chartData = moqList.map(m => ({
    name: m.materialCode, moq: m.moq, reqQty: m.reqQty, currentStock: m.currentStock,
  }));

  return (
    <div style={{ padding: '20px 24px' }}>
      {notification && (
        <div style={{ position: 'fixed', top: 20, right: 24, background: '#0F172A', color: 'white', borderRadius: 10, padding: '12px 18px', fontSize: 13, fontWeight: 600, zIndex: 1000, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          {notification}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">MOQ Management</h1>
          <p className="page-subtitle">Minimum Order Quantity master, exception workflow, and approval tracking</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={exportExcel}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Export Excel
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
            Add MOQ Entry
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Materials', value: moqList.length, color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE' },
          { label: 'Below MOQ', value: belowMOQ.length, color: '#B45309', bg: '#FFFBEB', border: '#FCD34D' },
          { label: 'Exceptions Pending', value: moqList.filter(m => m.status === 'pending-approval').length, color: '#DC2626', bg: '#FEF2F2', border: '#FCA5A5' },
          { label: 'Exceptions Approved', value: moqList.filter(m => m.status === 'exception-approved').length, color: '#059669', bg: '#ECFDF5', border: '#6EE7B7' },
        ].map(k => (
          <div key={k.label} style={{ background: 'white', border: `1px solid ${k.border}`, borderRadius: 12, padding: '14px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 12, color: '#475569', marginTop: 3, fontWeight: 600 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="card" style={{ padding: '16px 16px 8px', marginBottom: 14 }}>
        <div className="section-header">
          <span className="section-title">MOQ vs Requirement vs Stock</span>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>Units / Kg / Nos</span>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barSize={16} margin={{ left: -15, right: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8', fontFamily: 'JetBrains Mono, monospace' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v, n) => [v, n === 'moq' ? 'MOQ' : n === 'reqQty' ? 'Req Qty' : 'Stock']} />
            <Bar dataKey="moq" fill="#1D4ED8" radius={[4,4,0,0]} name="moq" />
            <Bar dataKey="reqQty" fill="#F97316" radius={[4,4,0,0]} name="reqQty" />
            <Bar dataKey="currentStock" fill="#22C55E" radius={[4,4,0,0]} name="currentStock" />
          </BarChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', gap: 16, marginTop: 6, paddingBottom: 8 }}>
          {[['MOQ','#1D4ED8'],['Req Qty','#F97316'],['Stock','#22C55E']].map(([l,c]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
              <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '10px 14px', marginBottom: 12 }}>
        <div className="filter-bar">
          <input className="form-input" placeholder="Search material, supplier..." style={{ fontSize: 12.5, maxWidth: 260 }}
            value={search} onChange={e => setSearch(e.target.value)} />
          {['All','ok','below-moq','exception-approved','pending-approval'].map(s => (
            <button key={s} className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus(s)} style={{ fontSize: 11.5 }}>
              {s === 'All' ? 'All' : statusMeta[s]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Material Code</th>
              <th>Material Name</th>
              <th>Type</th>
              <th>Supplier</th>
              <th style={{ textAlign: 'right' }}>MOQ</th>
              <th>UOM</th>
              <th style={{ textAlign: 'right' }}>Req Qty</th>
              <th style={{ textAlign: 'right' }}>Current Stock</th>
              <th style={{ textAlign: 'right' }}>Deviation</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => {
              const deviation = m.reqQty - m.moq;
              return (
                <tr key={m.id} style={{ background: m.status === 'pending-approval' ? '#FFFAFA' : 'white' }}>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#1D4ED8' }}>{m.materialCode}</span></td>
                  <td style={{ fontWeight: 600, maxWidth: 180 }}>{m.materialName}</td>
                  <td><span className="badge badge-neutral" style={{ fontSize: 10.5 }}>{m.materialType}</span></td>
                  <td style={{ fontSize: 12, color: '#64748B' }}>{m.supplier}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{m.moq.toLocaleString()}</td>
                  <td style={{ fontSize: 12, color: '#64748B' }}>{m.uom}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>{m.reqQty.toLocaleString()}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', color: m.currentStock < m.moq * 0.3 ? '#DC2626' : '#059669', fontWeight: 700 }}>{m.currentStock.toLocaleString()}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12.5, fontWeight: 700, color: deviation < 0 ? '#DC2626' : '#16A34A' }}>
                      {deviation > 0 ? '+' : ''}{deviation.toLocaleString()}
                    </span>
                  </td>
                  <td><span className={`badge ${statusMeta[m.status].badgeClass}`}>{statusMeta[m.status].label}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 10.5 }} onClick={() => setViewItem(m)}>View</button>
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 10.5 }} onClick={() => setEditIdx(moqList.indexOf(m))}>Edit</button>
                      {(m.status === 'below-moq' || m.status === 'ok') && (
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 10.5 }} onClick={() => { setShowModal(m); setExceptionForm({ qty: String(m.reqQty), reason: '', approver: '' }); }}>Exception</button>
                      )}
                      {m.status === 'pending-approval' && (
                        <button className="btn btn-success btn-sm" style={{ fontSize: 10.5 }} onClick={() => approveException(m.id)}>Approve</button>
                      )}
                      {m.status === 'exception-approved' && (
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 10.5 }} onClick={() => setShowModal(m)}>Details</button>
                      )}
                      <button className="btn btn-danger btn-sm" style={{ fontSize: 10.5, padding: '4px 8px' }} onClick={() => deleteMOQ(m.id)}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><polyline points="3,6 5,6 21,6" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Exception modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 500, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0B1120', margin: 0 }}>
                {showModal.status === 'exception-approved' ? 'Exception Details' : 'Request MOQ Exception'}
              </h2>
              <button onClick={() => setShowModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: 20 }}>×</button>
            </div>

            <div style={{ background: '#F8FAFC', borderRadius: 10, padding: '12px 14px', marginBottom: 20, border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                <div><span style={{ color: '#64748B' }}>Material: </span><strong>{showModal.materialName}</strong></div>
                <div><span style={{ color: '#64748B' }}>Supplier: </span><strong>{showModal.supplier}</strong></div>
                <div><span style={{ color: '#64748B' }}>MOQ: </span><strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>{showModal.moq} {showModal.uom}</strong></div>
                <div><span style={{ color: '#64748B' }}>Req Qty: </span><strong style={{ fontFamily: 'JetBrains Mono, monospace', color: showModal.reqQty < showModal.moq ? '#DC2626' : '#16A34A' }}>{showModal.reqQty} {showModal.uom}</strong></div>
              </div>
            </div>

            {showModal.status === 'exception-approved' ? (
              <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ fontSize: 12, color: '#166534', marginBottom: 6, fontWeight: 700 }}>Exception Approved</div>
                <div><span style={{ fontSize: 12, color: '#64748B' }}>Exception Qty: </span><strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>{showModal.exceptionQty} {showModal.uom}</strong></div>
                <div style={{ marginTop: 4 }}><span style={{ fontSize: 12, color: '#64748B' }}>Reason: </span><span style={{ fontSize: 12, color: '#374151' }}>{showModal.exceptionReason}</span></div>
                <div style={{ marginTop: 4 }}><span style={{ fontSize: 12, color: '#64748B' }}>Approved by: </span><strong style={{ fontSize: 12 }}>{showModal.exceptionApprover}</strong></div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="form-label">Exception Quantity ({showModal.uom})</label>
                  <input className="form-input" type="number" value={exceptionForm.qty}
                    onChange={e => setExceptionForm(f => ({ ...f, qty: e.target.value }))} placeholder={`Enter qty (MOQ: ${showModal.moq})`} />
                </div>
                <div>
                  <label className="form-label">Reason for Exception</label>
                  <textarea className="form-input" rows={3} value={exceptionForm.reason}
                    onChange={e => setExceptionForm(f => ({ ...f, reason: e.target.value }))} placeholder="Explain why MOQ cannot be met..." style={{ resize: 'none' }} />
                </div>
                <div>
                  <label className="form-label">Approver Name</label>
                  <input className="form-input" value={exceptionForm.approver}
                    onChange={e => setExceptionForm(f => ({ ...f, approver: e.target.value }))} placeholder="Enter approver name" />
                </div>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" onClick={() => setShowModal(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={submitException}>Submit for Approval</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add MOQ modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 520, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Add MOQ Entry</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94A3B8' }}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label className="form-label">Material Code</label>
                <input className="form-input" value={newMOQ.materialCode} onChange={e => setNewMOQ(f => ({ ...f, materialCode: e.target.value }))} placeholder="e.g. RM-0010" />
              </div>
              <div>
                <label className="form-label">UOM</label>
                <select className="form-input form-select" value={newMOQ.uom} onChange={e => setNewMOQ(f => ({ ...f, uom: e.target.value }))}>
                  <option>Kg</option><option>Nos</option><option>Sqm</option><option>Ltrs</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Material Name</label>
                <input className="form-input" value={newMOQ.materialName} onChange={e => setNewMOQ(f => ({ ...f, materialName: e.target.value }))} placeholder="Enter material name" />
              </div>
              <div>
                <label className="form-label">Material Type</label>
                <select className="form-input form-select" value={newMOQ.materialType} onChange={e => setNewMOQ(f => ({ ...f, materialType: e.target.value }))}>
                  <option>API</option><option>Excipient</option><option>Primary Packaging</option><option>Secondary Packaging</option>
                </select>
              </div>
              <div>
                <label className="form-label">Supplier</label>
                <input className="form-input" value={newMOQ.supplier} onChange={e => setNewMOQ(f => ({ ...f, supplier: e.target.value }))} placeholder="Supplier name" />
              </div>
              <div>
                <label className="form-label">MOQ</label>
                <input className="form-input" type="number" value={newMOQ.moq} onChange={e => setNewMOQ(f => ({ ...f, moq: e.target.value }))} placeholder="0" />
              </div>
              <div>
                <label className="form-label">Lead Time (days)</label>
                <input className="form-input" type="number" value={newMOQ.leadTime} onChange={e => setNewMOQ(f => ({ ...f, leadTime: e.target.value }))} placeholder="0" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addMOQ}>Add Entry</button>
            </div>
          </div>
        </div>
      )}

      {viewItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setViewItem(null)}>
          <div style={{ background: 'white', borderRadius: 14, width: '100%', maxWidth: 600, maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1120', margin: 0 }}>MOQ Detail — {viewItem.materialCode}</h2>
              <button onClick={() => setViewItem(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {([['Material Code', viewItem.materialCode],['Material Name', viewItem.materialName],['Material Type', viewItem.materialType],['Supplier', viewItem.supplier],['MOQ', String(viewItem.moq)],['UOM', viewItem.uom],['Current Stock', String(viewItem.currentStock)],['Required Qty', String(viewItem.reqQty)],['Lead Time (Days)', String(viewItem.leadTime)],['Status', viewItem.status],['Exception Approved', String(viewItem.exceptionApproved)],['Exception Qty', String(viewItem.exceptionQty)],['Exception Approver', viewItem.exceptionApprover],['Last Reviewed', viewItem.lastReviewed],['Exception Reason', viewItem.exceptionReason]] as [string, string][]).map(([label, value]) => (
                <div key={label} style={{ gridColumn: label === 'Exception Reason' ? 'span 2' : 'auto' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', marginBottom: 3, textTransform: 'uppercase' }}>{label}</div>
                  <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500, padding: '6px 10px', background: '#F8FAFC', borderRadius: 6, border: '1px solid #E2E8F0' }}>{value || '—'}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditIdx(moqList.indexOf(viewItem)); setViewItem(null); }}>Edit This Entry</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {editIdx !== null && (
        <EditModal
          title={`Edit MOQ — ${moqList[editIdx]?.materialCode}`}
          fields={[
            { key: 'materialCode', label: 'Material Code', readonly: true },
            { key: 'materialName', label: 'Material Name' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'moq', label: 'MOQ', type: 'number' },
            { key: 'uom', label: 'UOM' },
            { key: 'currentStock', label: 'Current Stock', type: 'number' },
            { key: 'reqQty', label: 'Required Qty', type: 'number' },
            { key: 'leadTime', label: 'Lead Time (Days)', type: 'number' },
            { key: 'status', label: 'Status', type: 'select', options: ['ok','below-moq','exception-approved','pending-approval'] },
            { key: 'exceptionApproved', label: 'Exception Approved', type: 'boolean' },
            { key: 'exceptionQty', label: 'Exception Qty', type: 'number' },
            { key: 'exceptionReason', label: 'Exception Reason', span: 2 },
          ]}
          initialValues={moqList[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { setMoqList(prev => prev.map((item, i) => i === editIdx ? { ...item, ...vals } as MOQItem : item)); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
