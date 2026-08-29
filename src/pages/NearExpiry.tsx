import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

function getExpiryStatus(days: number) {
  if (days <= 0) return { label: 'Expired', badge: 'badge-critical', dot: 'dot-critical', bg: '#FEF2F2' };
  if (days <= 90) return { label: 'Expiring < 3M', badge: 'badge-warning', dot: 'dot-warning', bg: '#FFF7ED' };
  if (days <= 180) return { label: '90–180 Days', badge: 'badge-monitoring', dot: 'dot-monitoring', bg: '#FEFCE8' };
  return { label: '180–365 Days', badge: 'badge-success', dot: 'dot-success', bg: 'white' };
}

export default function NearExpiry({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const batches = data.batches;
  const sampleBatches = [
    ...batches,
    { materialCode: 'RM-0001', materialName: 'Paracetamol API', materialType: 'API', batchNo: 'BT/PAR/2025/012', arNo: 'AR-2025-0089', qtyReceived: 200, presentStock: 42, uom: 'Kg', mfgDate: '2023-12-01', expDate: '2026-11-30', receiptDate: '2024-01-10', grnNo: 'GRN/2024/0045', grnDate: '2024-01-10', poNo: 'PO-2024-0022', warehouse: 'WH-01', location: 'R-A-02', status: 'near-expiry', supplier: 'Granules India Ltd', manufacturer: 'Granules India Ltd', daysToExpiry: 93 },
    { materialCode: 'RM-0003', materialName: 'Amoxicillin Trihydrate', materialType: 'API', batchNo: 'BT/AMX/2024/009', arNo: 'AR-2024-0112', qtyReceived: 100, presentStock: 22, uom: 'Kg', mfgDate: '2022-09-01', expDate: '2026-08-31', receiptDate: '2022-10-05', grnNo: 'GRN/2022/0312', grnDate: '2022-10-05', poNo: 'PO-2022-0456', warehouse: 'WH-02', location: 'R-C-01', status: 'expired', supplier: 'Aurobindo Pharma', manufacturer: 'Aurobindo Pharma', daysToExpiry: -2 },
  ];
  const expired = sampleBatches.filter(b => b.daysToExpiry <= 0).length;
  const within3m = sampleBatches.filter(b => b.daysToExpiry > 0 && b.daysToExpiry <= 90).length;
  const between3_6m = sampleBatches.filter(b => b.daysToExpiry > 90 && b.daysToExpiry <= 180).length;
  const between6_12m = sampleBatches.filter(b => b.daysToExpiry > 180 && b.daysToExpiry <= 365).length;

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Near-Expiry Material Dashboard</h1>
          <p className="page-subtitle">Monitor batch expiry dates and take timely action</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">Export Excel</button>
          <button className="btn btn-secondary btn-sm">Print Report</button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Total Expired', value: expired, color: '#DC2626', bg: '#FEF2F2', icon: '🔴' },
          { label: 'Expiring < 3M', value: within3m, color: '#EA580C', bg: '#FFF7ED', icon: '🟠' },
          { label: '90–180 Days', value: between3_6m, color: '#CA8A04', bg: '#FEFCE8', icon: '🟡' },
          { label: '180–365 Days', value: between6_12m, color: '#16A34A', bg: '#F0FDF4', icon: '🟢' },
          { label: 'Qty at Risk (Kg)', value: '109', color: '#DC2626', bg: '#FEF2F2', icon: '📦' },
          { label: 'Value at Risk', value: '₹4.8 L', color: '#DC2626', bg: '#FEF2F2', icon: '💰' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{k.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Status legend */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 12, padding: '10px 14px', background: 'white', borderRadius: 8, border: '1px solid #E2E8F0' }}>
        {[
          ['dot-critical','#DC2626','🔴 Expired'],
          ['dot-warning','#EA580C','🟠 Expiring within 3 months'],
          ['dot-monitoring','#CA8A04','🟡 90–180 Days'],
          ['dot-success','#16A34A','🟢 180–365 Days'],
        ].map(([dot, , label]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className={`dot ${dot}`} />
            <span style={{ fontSize: 12, color: '#475569' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9' }}>
          <div className="filter-bar">
            <input className="form-input" placeholder="Search by material, batch, GRN..." style={{ fontSize: 12.5, maxWidth: 280 }} />
            <select className="form-input form-select" style={{ width: 160, fontSize: 12.5 }}>
              <option>All Expiry Categories</option>
              <option>Expired</option>
              <option>Expiring within 3M</option>
              <option>90–180 Days</option>
              <option>180–365 Days</option>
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
                <th>Batch No.</th>
                <th style={{ textAlign: 'right' }}>Qty</th>
                <th>UOM</th>
                <th>Supplier</th>
                <th>GRN No.</th>
                <th>Mfg Date</th>
                <th>Expiry Date</th>
                <th style={{ textAlign: 'right' }}>Days Left</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sampleBatches.sort((a, b) => a.daysToExpiry - b.daysToExpiry).map((b, i) => {
                const s = getExpiryStatus(b.daysToExpiry);
                return (
                  <tr key={i} style={{ background: s.bg }}>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{b.materialCode}</span></td>
                    <td style={{ fontWeight: 500 }}>{b.materialName}</td>
                    <td><span className="badge badge-info">{'materialType' in b ? b.materialType : 'API'}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5 }}>{b.batchNo}</span></td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600 }}>{b.presentStock}</td>
                    <td>{b.uom}</td>
                    <td style={{ fontSize: 12 }}>{b.supplier}</td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5 }}>{b.grnNo}</span></td>
                    <td style={{ fontSize: 12, color: '#64748B' }}>{b.mfgDate}</td>
                    <td style={{ fontSize: 12, fontWeight: 600, color: b.daysToExpiry <= 90 ? '#DC2626' : '#1E293B' }}>{b.expDate}</td>
                    <td style={{ textAlign: 'right' }}>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: b.daysToExpiry <= 0 ? '#DC2626' : b.daysToExpiry <= 90 ? '#EA580C' : '#CA8A04' }}>
                        {b.daysToExpiry <= 0 ? `${Math.abs(b.daysToExpiry)}d ago` : `${b.daysToExpiry}d`}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className={`dot ${s.dot}`} />
                        <span className={`badge ${s.badge}`}>{s.label}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {b.daysToExpiry <= 0
                          ? <button className="btn btn-danger btn-sm" style={{ fontSize: 11 }}>Quarantine</button>
                          : b.daysToExpiry <= 90
                          ? <button className="btn btn-primary btn-sm" style={{ fontSize: 11 }}>Use Now</button>
                          : <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }}>Monitor</button>
                        }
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
          title={`Edit Batch — ${sampleBatches[editIdx]?.batchNo}`}
          fields={[
            { key: 'materialCode', label: 'Material Code', readonly: true },
            { key: 'batchNo', label: 'Batch No.', readonly: true },
            { key: 'presentStock', label: 'Present Stock', type: 'number' },
            { key: 'uom', label: 'UOM' },
            { key: 'mfgDate', label: 'Mfg Date', type: 'date' },
            { key: 'expDate', label: 'Expiry Date', type: 'date' },
            { key: 'receiptDate', label: 'Receipt Date', type: 'date' },
            { key: 'grnNo', label: 'GRN No.' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'warehouse', label: 'Warehouse' },
            { key: 'location', label: 'Location' },
            { key: 'status', label: 'Status', type: 'select', options: ['approved','near-expiry','expired','under-test','consumed'] },
          ]}
          initialValues={sampleBatches[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => {
            if (editIdx < batches.length) updateItem('batches', editIdx, vals as never);
            refresh();
            setEditIdx(null);
          }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
