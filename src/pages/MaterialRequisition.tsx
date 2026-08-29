import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import type { Indent } from '../data/store';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

const statusConfig: Record<string, { label: string; className: string }> = {
  overdue: { label: 'Overdue', className: 'badge-critical' },
  pending: { label: 'Pending', className: 'badge-warning' },
  approved: { label: 'Approved', className: 'badge-success' },
  submitted: { label: 'Submitted', className: 'badge-info' },
  draft: { label: 'Draft', className: 'badge-neutral' },
};

const alternateMaterials = [
  { code: 'RM-0011', name: 'Acetaminophen USP Grade', type: 'API', availableQty: 320, reqQty: 500, unitCost: 820, leadTime: 14, supplier: 'Mallinckrodt Pharma', moq: 250, stockStatus: 'Available', approvalStatus: 'Approved Alternate', score: 92, badges: ['Best Alternative', 'Available Now'] },
  { code: 'RM-0012', name: "Paracetamol BP (Alkem)", type: 'API', availableQty: 180, reqQty: 500, unitCost: 760, leadTime: 18, supplier: 'Alkem Laboratories', moq: 300, stockStatus: 'Partial', approvalStatus: 'Conditionally Approved', score: 78, badges: ['Lower Cost'] },
  { code: 'RM-0013', name: 'Paracetamol IP (Cipla)', type: 'API', availableQty: 0, reqQty: 500, unitCost: 840, leadTime: 12, supplier: 'Cipla API Division', moq: 200, stockStatus: 'Not in Stock', approvalStatus: 'Approved Alternate', score: 65, badges: ['Shorter Lead Time'] },
];

export default function MaterialRequisition({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const indents = data.indents;
  const [activeTab, setActiveTab] = useState<'list' | 'form'>('list');
  const [selectedIndent, setSelectedIndent] = useState<Indent | null>(null);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [viewIndent, setViewIndent] = useState<typeof indents[0] | null>(null);
  const [showMOQ, setShowMOQ] = useState(false);
  const [showAlternates, setShowAlternates] = useState(false);
  const [formData, setFormData] = useState({
    department: 'Production',
    product: 'Paracetamol 500mg Tablets',
    productionBatch: 'MFG/PAR/2026/09',
    materialCode: 'RM-0001',
    materialName: 'Paracetamol API',
    materialType: 'API',
    reqQty: '500',
    availableStock: '145',
    bufferQty: '50',
    moq: '500',
    proposedOrderQty: '500',
    supplier: 'Granules India Ltd',
    requiredDate: '2026-09-10',
    priority: 'High',
    remarks: '',
  });

  const moqCheck = parseInt(formData.reqQty) < parseInt(formData.moq);

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Material Requisition / Indent</h1>
          <p className="page-subtitle">Raise and track material indent requests</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className={`btn ${activeTab === 'list' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setActiveTab('list')}>Indent List</button>
          <button className={`btn ${activeTab === 'form' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => { setActiveTab('form'); setSelectedIndent(null); }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            New Indent
          </button>
        </div>
      </div>

      {activeTab === 'list' && (
        <>
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, marginBottom: 16 }}>
            {[
              { label: 'Total Indents', value: '6', color: '#1D4ED8' },
              { label: 'Draft', value: '1', color: '#64748B' },
              { label: 'Submitted', value: '1', color: '#0284C7' },
              { label: 'Pending Approval', value: '2', color: '#D97706' },
              { label: 'Approved', value: '1', color: '#059669' },
              { label: 'Overdue', value: '1', color: '#DC2626' },
            ].map(k => (
              <div key={k.label} className="kpi-card" style={{ padding: 12, borderLeft: `3px solid ${k.color}` }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{k.label}</div>
              </div>
            ))}
          </div>

          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9' }}>
              <div className="filter-bar">
                <input className="form-input" placeholder="Search by indent no, material, product..." style={{ fontSize: 12.5, maxWidth: 320 }} />
                <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
                  <option>All Statuses</option>
                  <option>Overdue</option>
                  <option>Pending</option>
                  <option>Approved</option>
                </select>
                <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
                  <option>All Departments</option>
                  <option>Production</option>
                  <option>Formulation</option>
                </select>
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Indent No.</th>
                    <th>Request Date</th>
                    <th>Dept</th>
                    <th>Product</th>
                    <th>Material</th>
                    <th>Type</th>
                    <th>Req Qty</th>
                    <th>Avail Stock</th>
                    <th>MOQ</th>
                    <th>Proposed Order</th>
                    <th>Required Date</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Aging</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {indents.map((row, i) => (
                    <tr key={`ind-${i}`} style={{ cursor: 'pointer' }} onClick={() => { setSelectedIndent(row); setActiveTab('form'); }}>
                      <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#1D4ED8' }}>{row.indentNo}</span></td>
                      <td style={{ fontSize: 12, color: '#475569' }}>{row.requestDate}</td>
                      <td>{row.department}</td>
                      <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.product}</td>
                      <td style={{ fontWeight: 600 }}>{row.materialName}</td>
                      <td><span className="badge badge-info">{row.materialType}</span></td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.reqQty}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: row.availableStock < row.reqQty ? '#DC2626' : '#16A34A' }}>{row.availableStock}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{row.moq}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600 }}>{row.proposedOrderQty || '—'}</td>
                      <td style={{ fontSize: 12, color: '#475569' }}>{row.requiredDate}</td>
                      <td><span className={`badge ${row.priority === 'High' ? 'badge-critical' : 'badge-neutral'}`}>{row.priority}</span></td>
                      <td><span className={`badge ${statusConfig[row.status]?.className}`}>{statusConfig[row.status]?.label}</span></td>
                      <td>
                        <span style={{ fontSize: 12, color: row.aging > 45 ? '#DC2626' : row.aging > 20 ? '#EA580C' : '#64748B', fontWeight: row.aging > 45 ? 700 : 400 }}>{row.aging}d</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11 }} onClick={e => { e.stopPropagation(); setViewIndent(row); }}>View</button>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11 }} onClick={e => { e.stopPropagation(); setEditIdx(i); }}>Edit</button>
                          {row.status === 'submitted' && <button className="btn btn-success btn-sm" style={{ padding: '3px 8px', fontSize: 11 }}>Approve</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'form' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>
          {/* Form */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  {selectedIndent ? selectedIndent.indentNo : 'New Indent — Auto: IND-2026-0051'}
                </h2>
                <p style={{ fontSize: 12, color: '#64748B', margin: '3px 0 0' }}>
                  {selectedIndent ? `Raised by ${selectedIndent.responsiblePerson}` : 'Material Requisition Form'}
                </p>
              </div>
              {selectedIndent && <span className={`badge ${statusConfig[selectedIndent.status]?.className}`} style={{ fontSize: 12 }}>{statusConfig[selectedIndent.status]?.label}</span>}
            </div>

            {/* MOQ Warning */}
            {moqCheck && (
              <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, padding: '14px 16px', marginBottom: 20 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="#EA580C" strokeWidth="2"/><line x1="12" y1="9" x2="12" y2="13" stroke="#EA580C" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round"/></svg>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#EA580C' }}>MOQ Warning — Requested quantity is below the defined MOQ</div>
                    <div style={{ fontSize: 12, color: '#92400E', marginTop: 3 }}>
                      Requested: <strong>{formData.reqQty}</strong> · MOQ: <strong>{formData.moq}</strong> · Difference: <strong>{parseInt(formData.moq) - parseInt(formData.reqQty)}</strong> · Suggested: <strong>{formData.moq}</strong>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm">Accept MOQ Qty ({formData.moq})</button>
                  <button className="btn btn-secondary btn-sm">Proceed with Exception</button>
                  <button className="btn btn-secondary btn-sm">Cancel</button>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              {[
                { label: 'Indent Number', value: selectedIndent?.indentNo || 'Auto-generated', disabled: true },
                { label: 'Request Date', value: selectedIndent?.requestDate || '2026-08-29', type: 'date' },
                { label: 'Required Date', value: selectedIndent?.requiredDate || formData.requiredDate, type: 'date', key: 'requiredDate' },
                { label: 'Department', value: selectedIndent?.department || formData.department, key: 'department' },
                { label: 'Product', value: selectedIndent?.product || formData.product, key: 'product' },
                { label: 'Production Batch', value: selectedIndent?.productionBatch || formData.productionBatch, key: 'productionBatch' },
                { label: 'Material Code', value: selectedIndent?.materialCode || formData.materialCode, key: 'materialCode' },
                { label: 'Material Name', value: selectedIndent?.materialName || formData.materialName, key: 'materialName' },
                { label: 'Material Type', value: selectedIndent?.materialType || formData.materialType, key: 'materialType' },
                { label: 'Required Quantity', value: selectedIndent?.reqQty?.toString() || formData.reqQty, type: 'number', key: 'reqQty', highlight: true },
                { label: 'Available Stock', value: selectedIndent?.availableStock?.toString() || formData.availableStock, disabled: true },
                { label: 'Buffer Quantity', value: selectedIndent?.bufferQty?.toString() || formData.bufferQty },
                { label: 'MOQ', value: selectedIndent?.moq?.toString() || formData.moq, disabled: true },
                { label: 'Proposed Order Qty', value: selectedIndent?.proposedOrderQty?.toString() || formData.proposedOrderQty, type: 'number', highlight: true },
                { label: 'Supplier', value: selectedIndent?.supplier || formData.supplier },
                { label: 'Expected Delivery', value: selectedIndent?.expectedDelivery || '2026-09-15', type: 'date' },
                { label: 'Priority', value: selectedIndent?.priority || formData.priority },
              ].map(f => (
                <div key={f.label}>
                  <label className="form-label">{f.label}</label>
                  <input
                    className="form-input"
                    type={f.type || 'text'}
                    value={f.value || ''}
                    disabled={f.disabled}
                    readOnly={!f.key}
                    style={{ background: f.disabled ? '#F8FAFC' : f.highlight ? '#EFF6FF' : 'white', fontFamily: f.type === 'number' ? 'JetBrains Mono, monospace' : 'inherit', fontSize: f.type === 'number' ? 13 : 12.5 }}
                    onChange={f.key ? e => setFormData(prev => ({ ...prev, [f.key!]: e.target.value })) : undefined}
                  />
                </div>
              ))}
              <div style={{ gridColumn: 'span 3' }}>
                <label className="form-label">Remarks</label>
                <textarea className="form-input" rows={2} value={selectedIndent?.remarks || formData.remarks} readOnly={!!selectedIndent} onChange={e => !selectedIndent && setFormData(f => ({ ...f, remarks: e.target.value }))} style={{ resize: 'vertical', fontSize: 12.5 }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 20, paddingTop: 16, borderTop: '1px solid #F1F5F9' }}>
              <button className="btn btn-primary">Submit for Approval</button>
              <button className="btn btn-secondary">Save Draft</button>
              {selectedIndent?.status === 'submitted' && <button className="btn btn-success">Approve</button>}
              {selectedIndent?.status === 'submitted' && <button className="btn btn-danger">Reject</button>}
              <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={() => setActiveTab('list')}>Cancel</button>
            </div>
          </div>

          {/* Side panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Alternate Materials */}
            <div className="card" style={{ padding: 16 }}>
              <div className="section-header">
                <span className="section-title">Alternate Material Suggestions</span>
                <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setShowAlternates(!showAlternates)}>
                  {showAlternates ? 'Hide' : 'Show'}
                </button>
              </div>
              {showAlternates && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {alternateMaterials.map(alt => (
                    <div key={alt.code} style={{ border: '1px solid #E2E8F0', borderRadius: 8, padding: 12, position: 'relative', overflow: 'hidden' }}>
                      {alt.score >= 90 && <div style={{ position: 'absolute', top: 0, right: 0, background: '#1D4ED8', color: 'white', fontSize: 9, fontWeight: 700, padding: '2px 8px', borderBottomLeftRadius: 6, letterSpacing: '0.05em' }}>BEST MATCH</div>}
                      <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                        {alt.badges.map(b => <span key={b} className="badge badge-info" style={{ fontSize: 10 }}>{b}</span>)}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginBottom: 2 }}>{alt.name}</div>
                      <div style={{ fontSize: 11, color: '#64748B', marginBottom: 8 }}>{alt.code} · {alt.supplier}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 10 }}>
                        {[
                          ['Available', `${alt.availableQty} Kg`],
                          ['Unit Cost', `₹${alt.unitCost}/Kg`],
                          ['Lead Time', `${alt.leadTime} days`],
                          ['MOQ', `${alt.moq} Kg`],
                        ].map(([k, v]) => (
                          <div key={k} style={{ fontSize: 11 }}>
                            <span style={{ color: '#94A3B8' }}>{k}: </span>
                            <span style={{ color: '#1E293B', fontWeight: 600 }}>{v}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ marginBottom: 8 }}>
                        <span className={`badge ${alt.approvalStatus === 'Approved Alternate' ? 'badge-success' : 'badge-monitoring'}`} style={{ fontSize: 10 }}>{alt.approvalStatus}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-primary btn-sm" style={{ flex: 1, fontSize: 11, justifyContent: 'center' }}>Select</button>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }}>Compare</button>
                      </div>
                      <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{ height: 4, borderRadius: 2, flex: 1, background: '#F1F5F9', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${alt.score}%`, background: alt.score >= 90 ? '#22C55E' : alt.score >= 70 ? '#EAB308' : '#EF4444', borderRadius: 2 }} />
                        </div>
                        <span style={{ fontSize: 10, color: '#64748B', fontWeight: 600 }}>{alt.score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {!showAlternates && (
                <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setShowAlternates(true)}>
                  View {alternateMaterials.length} Alternate Materials
                </button>
              )}
            </div>

            {/* Approval Status */}
            <div className="card" style={{ padding: 16 }}>
              <div className="section-title" style={{ marginBottom: 12 }}>Approval Trail</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { step: 'Indent Created', user: 'Manish Kumar', date: '01 Jul 2026', status: 'done' },
                  { step: 'Submitted for Approval', user: 'Manish Kumar', date: '01 Jul 2026', status: 'done' },
                  { step: 'QA Review', user: 'Priya Sharma', date: 'Pending', status: selectedIndent?.status === 'approved' ? 'done' : 'pending' },
                  { step: 'Management Approval', user: 'Arun Joshi', date: 'Pending', status: 'pending' },
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: s.status === 'done' ? '#22C55E' : '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                      {s.status === 'done' && <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{s.step}</div>
                      <div style={{ fontSize: 11, color: '#94A3B8' }}>{s.user} · {s.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {viewIndent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setViewIndent(null)}>
          <div style={{ background: 'white', borderRadius: 14, width: '100%', maxWidth: 600, maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: '#0B1120', margin: 0 }}>Indent Detail — {viewIndent.indentNo}</h2>
              <button onClick={() => setViewIndent(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {([['Indent No', viewIndent.indentNo],['Department', viewIndent.department],['Material Code', viewIndent.materialCode],['Material Name', viewIndent.materialName],['Material Type', viewIndent.materialType],['Required Qty', String(viewIndent.reqQty)],['Available Stock', String(viewIndent.availableStock)],['Buffer Qty', String(viewIndent.bufferQty)],['MOQ', String(viewIndent.moq)],['Proposed Order Qty', String(viewIndent.proposedOrderQty)],['Supplier', viewIndent.supplier],['Priority', viewIndent.priority],['Status', viewIndent.status],['Request Date', viewIndent.requestDate],['Required Date', viewIndent.requiredDate],['Remarks', viewIndent.remarks]] as [string, string][]).map(([label, value]) => (
                <div key={label} style={{ gridColumn: label === 'Remarks' ? 'span 2' : 'auto' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', marginBottom: 3, textTransform: 'uppercase' }}>{label}</div>
                  <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500, padding: '6px 10px', background: '#F8FAFC', borderRadius: 6, border: '1px solid #E2E8F0' }}>{value || '—'}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditIdx(indents.indexOf(viewIndent)); setViewIndent(null); }}>Edit This Indent</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setViewIndent(null)}>Close</button>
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
