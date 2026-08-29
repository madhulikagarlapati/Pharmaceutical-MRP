import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import EditModal from '../components/EditModal';
import { updateItem } from '../data/store';

interface Props { onNavigate: (page: string) => void; }

const agingBands = ['30 Days', '60 Days', '90 Days', '180 Days', '365+ Days'];
const agingColors: Record<string, string> = { '30 Days': '#EAB308', '60 Days': '#F97316', '90 Days': '#EF4444', '180 Days': '#DC2626', '365+ Days': '#7F1D1D' };
const agingBadges: Record<string, string> = { '30 Days': 'badge-monitoring', '60 Days': 'badge-warning', '90 Days': 'badge-critical', '180 Days': 'badge-critical', '365+ Days': 'badge-critical' };

const actionColors: Record<string, string> = {
  'Use in upcoming production': '#1D4ED8',
  'Transfer': '#7C3AED',
  'Return to supplier': '#0284C7',
  'Review for expiry': '#EA580C',
  'Dispose / write-off': '#DC2626',
  'Management review': '#64748B',
};

export default function NonMoving({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const nonMovingMaterials = data.nonMovingMaterials;
  const [activeBand, setActiveBand] = useState('All');
  const [editIdx, setEditIdx] = useState<number | null>(null);

  const totalValue = nonMovingMaterials.reduce((a, m) => a + m.value, 0);
  const filtered = activeBand === 'All' ? nonMovingMaterials : nonMovingMaterials.filter(m => m.agingCategory === activeBand);

  const agingChartData = agingBands.map(band => ({
    band: band.replace(' Days', 'd').replace('365+', '365+'),
    count: nonMovingMaterials.filter(m => m.agingCategory === band).length,
    value: nonMovingMaterials.filter(m => m.agingCategory === band).reduce((a, m) => a + m.value / 1000, 0),
  }));

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Non-Moving Material Dashboard</h1>
          <p className="page-subtitle">Identify and act on stagnant inventory</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm">Export Excel</button>
          <button className="btn btn-secondary btn-sm">Print Report</button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Total Non-Moving', value: nonMovingMaterials.length, color: '#64748B' },
          { label: 'Not Moved 90+ Days', value: nonMovingMaterials.filter(m => m.daysSinceMovement >= 90).length, color: '#DC2626' },
          { label: 'Not Moved 60+ Days', value: nonMovingMaterials.filter(m => m.daysSinceMovement >= 60).length, color: '#EA580C' },
          { label: 'Total Quantity (units)', value: nonMovingMaterials.reduce((a, m) => a + m.qty, 0).toLocaleString(), color: '#7C3AED' },
          { label: 'Total Inventory Value', value: `₹${(totalValue / 100000).toFixed(1)}L`, color: '#DC2626' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
        <div className="card" style={{ padding: 16 }}>
          <div className="section-header"><span className="section-title">Non-Moving by Aging Band (Count)</span></div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={agingChartData} barSize={28}>
              <XAxis dataKey="band" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="count" name="Materials" radius={[4,4,0,0]}>
                {agingChartData.map((entry, i) => (
                  <rect key={i} fill={Object.values(agingColors)[i] || '#64748B'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="section-header"><span className="section-title">Inventory Value at Risk (₹ '000)</span></div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={agingChartData} barSize={28}>
              <XAxis dataKey="band" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="value" name="Value (₹ K)" fill="#EF4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Aging filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {['All', ...agingBands].map(band => (
          <button
            key={band}
            onClick={() => setActiveBand(band)}
            style={{
              padding: '5px 14px',
              borderRadius: 20,
              border: `1px solid ${activeBand === band ? (agingColors[band] || '#1D4ED8') : '#E2E8F0'}`,
              background: activeBand === band ? (agingColors[band] || '#1D4ED8') : 'white',
              color: activeBand === band ? 'white' : '#475569',
              fontSize: 12,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {band}
          </button>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Material Code</th>
                <th>Material Name</th>
                <th>Type</th>
                <th>Batch No.</th>
                <th>Warehouse</th>
                <th style={{ textAlign: 'right' }}>Qty</th>
                <th>UOM</th>
                <th style={{ textAlign: 'right' }}>Inventory Value</th>
                <th>Last Movement</th>
                <th style={{ textAlign: 'right' }}>Days Idle</th>
                <th>Aging</th>
                <th>Recommended Action</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, i) => (
                <tr key={`nm-${i}`}>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 700, color: '#1D4ED8' }}>{m.code}</span></td>
                  <td style={{ fontWeight: 500 }}>{m.name}</td>
                  <td><span className="badge badge-info">{m.type}</span></td>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5 }}>{m.batchNo}</span></td>
                  <td>{m.warehouse}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>{m.qty.toLocaleString()}</td>
                  <td>{m.uom}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 600, color: '#DC2626' }}>₹{(m.value / 1000).toFixed(0)}K</td>
                  <td style={{ fontSize: 12, color: '#475569' }}>{m.lastMovement}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: m.daysSinceMovement >= 90 ? '#DC2626' : m.daysSinceMovement >= 60 ? '#EA580C' : '#CA8A04' }}>
                      {m.daysSinceMovement}d
                    </span>
                  </td>
                  <td><span className={`badge ${agingBadges[m.agingCategory]}`}>{m.agingCategory}</span></td>
                  <td>
                    <span style={{ fontSize: 12, color: actionColors[m.action] || '#475569', fontWeight: 500 }}>{m.action}</span>
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setEditIdx(i)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {editIdx !== null && (
        <EditModal
          title={`Edit Non-Moving — ${nonMovingMaterials[editIdx]?.code}`}
          fields={[
            { key: 'code', label: 'Material Code', readonly: true },
            { key: 'name', label: 'Material Name', readonly: true },
            { key: 'qty', label: 'Qty', type: 'number' },
            { key: 'uom', label: 'UOM' },
            { key: 'warehouse', label: 'Warehouse' },
            { key: 'batchNo', label: 'Batch No.' },
            { key: 'lastMovement', label: 'Last Movement Date', type: 'date' },
            { key: 'action', label: 'Recommended Action', type: 'select', options: ['Use in upcoming production','Transfer','Return to supplier','Review for expiry','Dispose / Write-off','Management review'] },
            { key: 'agingCategory', label: 'Aging Category', type: 'select', options: ['Slow Moving (30d+)','Non-Moving (90d+)','Dead Stock (180d+)'] },
          ]}
          initialValues={nonMovingMaterials[editIdx] as unknown as Record<string, unknown>}
          onSave={vals => { updateItem('nonMovingMaterials', editIdx, vals as never); refresh(); setEditIdx(null); }}
          onClose={() => setEditIdx(null)}
        />
      )}
    </div>
  );
}
