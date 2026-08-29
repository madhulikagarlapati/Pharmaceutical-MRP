import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

const statusConfig: Record<string, { label: string; badge: string }> = {
  overdue: { label: 'Overdue', badge: 'badge-critical' },
  partial: { label: 'Partial', badge: 'badge-warning' },
  planned: { label: 'Planned', badge: 'badge-monitoring' },
  'on-track': { label: 'On Track', badge: 'badge-success' },
  completed: { label: 'Completed', badge: 'badge-success' },
};

export default function SalesOrders({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const salesOrders = data.salesOrders;
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const monthlyChartData = data.monthlyChartData;
  const totalValue = salesOrders.reduce((a, o) => a + o.value, 0);
  const overdue = salesOrders.filter(o => o.status === 'overdue').length;
  const pending = salesOrders.reduce((a, o) => a + o.pendingQty, 0);

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Sales Orders & Pending Supply</h1>
          <p className="page-subtitle">Track open orders, planned supply, and delivery commitments</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">Export Excel</button>
          <button className="btn btn-primary btn-sm">New Sales Order</button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Total Orders', value: salesOrders.length, color: '#1D4ED8' },
          { label: 'Open Orders', value: salesOrders.filter(o => o.status !== 'completed').length, color: '#7C3AED' },
          { label: 'Completed', value: '0', color: '#059669' },
          { label: 'Overdue', value: overdue, color: '#DC2626' },
          { label: 'Pending Supply', value: pending.toLocaleString(), color: '#EA580C' },
          { label: 'Due This Month', value: '2', color: '#D97706' },
          { label: 'Order Value', value: `₹${(totalValue/100000).toFixed(1)}L`, color: '#0284C7' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 12 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
        <div className="card" style={{ padding: 16 }}>
          <div className="section-header">
            <span className="section-title">Orders vs Supply by Month</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={monthlyChartData}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="salesOrders" name="Sales Orders" stroke="#059669" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="indents" name="Pending Supply" stroke="#EF4444" strokeWidth={2} strokeDasharray="4 2" dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="section-header">
            <span className="section-title">Pending Supply by Product</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={salesOrders.slice(0, 5).map(o => ({ name: o.product.split(' ').slice(0,2).join(' '), pending: o.pendingQty, supplied: o.suppliedQty }))} barSize={18} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip />
              <Bar dataKey="pending" name="Pending" fill="#EF4444" radius={[0,3,3,0]} />
              <Bar dataKey="supplied" name="Supplied" fill="#22C55E" radius={[0,3,3,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9' }}>
          <div className="filter-bar">
            <input className="form-input" placeholder="Search by SO number, customer, product..." style={{ fontSize: 12.5, maxWidth: 300 }} />
            <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
              <option>All Statuses</option>
              <option>Overdue</option>
              <option>Partial</option>
              <option>Planned</option>
              <option>On Track</option>
            </select>
            <select className="form-input form-select" style={{ width: 140, fontSize: 12.5 }}>
              <option>All Customers</option>
              <option>Apollo Hospitals</option>
              <option>MedPlus Pharmacy</option>
            </select>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>SO Number</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Product</th>
                <th style={{ textAlign: 'right' }}>Order Qty</th>
                <th style={{ textAlign: 'right' }}>Supplied</th>
                <th style={{ textAlign: 'right' }}>Pending</th>
                <th>Required Delivery</th>
                <th>Planned Dispatch</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Value</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {salesOrders.map((so, i) => {
                const s = statusConfig[so.status] || { label: so.status, badge: 'badge-neutral' };
                return (
                  <tr key={`so-${i}`} style={{ background: so.status === 'overdue' ? '#FFFAFA' : 'white' }}>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#1D4ED8' }}>{so.soNo}</span></td>
                    <td style={{ fontWeight: 500 }}>{so.customer}</td>
                    <td style={{ fontSize: 12, color: '#64748B' }}>{so.orderDate}</td>
                    <td style={{ maxWidth: 160 }}>{so.product}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{so.qty.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#16A34A' }}>{so.suppliedQty.toLocaleString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: so.pendingQty > 0 ? '#DC2626' : '#16A34A' }}>{so.pendingQty.toLocaleString()}</span>
                    </td>
                    <td style={{ fontSize: 12, color: so.status === 'overdue' ? '#DC2626' : '#475569', fontWeight: so.status === 'overdue' ? 700 : 400 }}>{so.requiredDelivery}</td>
                    <td style={{ fontSize: 12, color: '#475569' }}>{so.plannedDispatch}</td>
                    <td><span className={`badge ${s.badge}`}>{s.label}</span></td>
                    <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600 }}>₹{(so.value / 100000).toFixed(1)}L</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }}>View</button>
                        {so.status === 'overdue' && <button className="btn btn-danger btn-sm" style={{ fontSize: 11 }}>Escalate</button>}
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
          title={`Edit Sales Order — ${salesOrders[editIdx]?.soNo}`}
          fields={[
            { key: 'soNo', label: 'SO Number', readonly: true },
            { key: 'customer', label: 'Customer' },
            { key: 'orderDate', label: 'Order Date', type: 'date' },
            { key: 'product', label: 'Product' },
            { key: 'qty', label: 'Order Qty', type: 'number' },
            { key: 'uom', label: 'UOM' },
            { key: 'suppliedQty', label: 'Supplied Qty', type: 'number' },
            { key: 'pendingQty', label: 'Pending Qty', type: 'number' },
            { key: 'requiredDelivery', label: 'Required Delivery', type: 'date' },
            { key: 'plannedProduction', label: 'Planned Production', type: 'date' },
            { key: 'plannedDispatch', label: 'Planned Dispatch', type: 'date' },
            { key: 'status', label: 'Status', type: 'select', options: ['on-track','planned','partial','overdue','completed'] },
            { key: 'value', label: 'Order Value (₹)', type: 'number' },
          ]}
          initialValues={salesOrders[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('salesOrders', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
