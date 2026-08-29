import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import { User } from '../data/users';

interface Props { onNavigate: (page: string) => void; currentUser: User; }

const COLORS = ['#1D4ED8','#7C3AED','#0284C7','#059669','#EA580C','#DC2626','#D97706','#475569'];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'white', border: '1px solid #DDE3ED', borderRadius: 10, padding: '10px 14px', fontSize: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <p style={{ fontWeight: 800, color: '#0B1120', marginBottom: 6, fontSize: 12.5 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: '3px 0', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: p.color, display: 'inline-block' }} />
          {p.name}: <strong style={{ color: '#0B1120' }}>{p.value.toLocaleString()}</strong>
        </p>
      ))}
    </div>
  );
};

const EmptyChart = ({ label }: { label: string }) => (
  <div style={{ height: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#CBD5E1', gap: 8 }}>
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" stroke="#CBD5E1" strokeWidth="1.5"/><path d="M8 17v-5M12 17v-9M16 17v-3" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round"/></svg>
    <span style={{ fontSize: 12, fontWeight: 500 }}>{label}</span>
  </div>
);

export default function Dashboard({ onNavigate, currentUser }: Props) {
  const { data, refresh } = useStoreData();
  void currentUser;

  const { materials, indents, batches, salesOrders, notifications,
    monthlyChartData, inventoryByType, availabilityData } = data;

  // ── Live KPI computations ──────────────────────────────────────────────
  const criticalMaterials = materials.filter(m => m.status === 'critical').length;
  const warningMaterials  = materials.filter(m => m.status === 'warning').length;
  const sufficientMaterials = materials.filter(m => m.presentStock >= m.reqQty).length;
  const excessMaterials   = materials.filter(m => m.presentStock > (m.reqQty || 0) * 1.5).length;
  const nearExpiry        = batches.filter(b => (b.daysToExpiry || 999) <= 90 && (b.daysToExpiry || 999) > 0).length;
  const expired           = batches.filter(b => (b.daysToExpiry || 999) <= 0).length;
  const pendingIndents    = indents.filter(i => i.status !== 'approved').length;
  const overdueIndents    = indents.filter(i => i.status === 'overdue').length;
  const openSO            = salesOrders.filter(o => o.status !== 'completed').length;
  const pendingSupply     = salesOrders.reduce((s, o) => s + (o.pendingQty || 0), 0);
  const nonMovingCount    = data.nonMovingMaterials.length;
  const totalStockValue   = materials.reduce((s, m) => s + (m.presentStock || 0) * 100, 0);

  const kpis = [
    { label: 'Total Materials', value: materials.length, sub: `${materials.filter(m=>m.type==='API').length} APIs`, color: '#1646C8', bg: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)', border: '#BFDBFE', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" stroke="#1646C8" strokeWidth="2"/></svg>, page: 'material-master' },
    { label: 'Stock Value', value: `₹${(totalStockValue/100000).toFixed(1)}L`, sub: 'Approx. value', color: '#0369A1', bg: 'linear-gradient(135deg,#F0F9FF,#E0F2FE)', border: '#BAE6FD', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="12" y1="1" x2="12" y2="23" stroke="#0369A1" strokeWidth="2" strokeLinecap="round"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="#0369A1" strokeWidth="2" strokeLinecap="round"/></svg>, page: 'reports' },
    { label: 'Materials Required', value: materials.filter(m => (m.reqQty||0) > 0).length, sub: 'With active req.', color: '#6D28D9', bg: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)', border: '#C4B5FD', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><polyline points="22,12 18,12 15,21 9,3 6,12 2,12" stroke="#6D28D9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>, page: 'material-planning' },
    { label: 'Materials Available', value: sufficientMaterials, sub: 'Sufficient stock', color: '#047857', bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', border: '#6EE7B7', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>, page: 'inventory' },
    { label: 'Material Shortage', value: criticalMaterials + warningMaterials, sub: `${criticalMaterials} critical`, color: '#B91C1C', bg: 'linear-gradient(135deg,#FEF2F2,#FEE2E2)', border: '#FCA5A5', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="#B91C1C" strokeWidth="2" strokeLinejoin="round"/><line x1="12" y1="9" x2="12" y2="13" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round"/></svg>, page: 'min-stock' },
    { label: 'Excess Materials', value: excessMaterials, sub: 'Overstock', color: '#B45309', bg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', border: '#FCD34D', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#B45309" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="16" stroke="#B45309" strokeWidth="2" strokeLinecap="round"/><line x1="8" y1="12" x2="16" y2="12" stroke="#B45309" strokeWidth="2" strokeLinecap="round"/></svg>, page: 'inventory' },
    { label: 'Pending Indents', value: pendingIndents, sub: `${overdueIndents} overdue`, color: '#7C3AED', bg: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)', border: '#C4B5FD', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#7C3AED" strokeWidth="2"/><polyline points="14,2 14,8 20,8" stroke="#7C3AED" strokeWidth="2"/></svg>, page: 'indent' },
    { label: 'Overdue Indents', value: overdueIndents, sub: 'Immediate action', color: '#DC2626', bg: 'linear-gradient(135deg,#FEF2F2,#FEE2E2)', border: '#FCA5A5', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#DC2626" strokeWidth="2"/><polyline points="12,6 12,12 16,14" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>, page: 'pending-indent' },
    { label: 'Near-Expiry', value: nearExpiry, sub: 'Within 90 days', color: '#C2410C', bg: 'linear-gradient(135deg,#FFF7ED,#FFEDD5)', border: '#FED7AA', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#C2410C" strokeWidth="2"/><polyline points="12,6 12,12 16,14" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>, page: 'near-expiry' },
    { label: 'Expired Batches', value: expired, sub: 'Action needed', color: '#9B1C1C', bg: 'linear-gradient(135deg,#FEF2F2,#FEE2E2)', border: '#FCA5A5', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#9B1C1C" strokeWidth="2"/><line x1="15" y1="9" x2="9" y2="15" stroke="#9B1C1C" strokeWidth="2" strokeLinecap="round"/><line x1="9" y1="9" x2="15" y2="15" stroke="#9B1C1C" strokeWidth="2" strokeLinecap="round"/></svg>, page: 'near-expiry' },
    { label: 'Non-Moving', value: nonMovingCount, sub: 'No movement 30d+', color: '#475569', bg: 'linear-gradient(135deg,#F1F5F9,#E2E8F0)', border: '#CBD5E1', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#475569" strokeWidth="2"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" stroke="#475569" strokeWidth="2" strokeLinecap="round"/></svg>, page: 'non-moving' },
    { label: 'Open Sales Orders', value: openSO, sub: `${salesOrders.filter(o=>o.pendingQty>0).length} pending`, color: '#059669', bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', border: '#6EE7B7', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#059669" strokeWidth="2"/><line x1="3" y1="6" x2="21" y2="6" stroke="#059669" strokeWidth="2"/></svg>, page: 'sales-orders' },
    { label: 'Pending Supply', value: pendingSupply.toLocaleString(), sub: 'Units', color: '#0284C7', bg: 'linear-gradient(135deg,#F0F9FF,#E0F2FE)', border: '#BAE6FD', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="1" y="3" width="15" height="13" rx="2" stroke="#0284C7" strokeWidth="2"/><path d="M16 8h4l3 3v5h-7V8z" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round"/><circle cx="5.5" cy="18.5" r="2.5" stroke="#0284C7" strokeWidth="2"/><circle cx="18.5" cy="18.5" r="2.5" stroke="#0284C7" strokeWidth="2"/></svg>, page: 'sales-orders' },
  ];

  // ── Derived chart data ─────────────────────────────────────────────────
  const criticalAlerts = notifications.filter(n => n.type === 'critical' || n.type === 'warning').slice(0, 5);
  const recentAudit = data.auditTrail.slice(-5).reverse();

  // Top 8 materials by stock level
  const topStockChart = [...materials]
    .sort((a, b) => (b.presentStock || 0) - (a.presentStock || 0))
    .slice(0, 8)
    .map(m => ({ name: m.name?.split(' ').slice(0, 2).join(' ') || m.code, stock: m.presentStock || 0, req: m.reqQty || 0 }));

  // Indent status distribution
  const indentStatusChart = [
    { name: 'Approved', value: indents.filter(i => i.status === 'approved').length, color: '#22C55E' },
    { name: 'Pending', value: indents.filter(i => i.status === 'pending' || i.status === 'submitted').length, color: '#F97316' },
    { name: 'Overdue', value: overdueIndents, color: '#EF4444' },
    { name: 'Other', value: indents.filter(i => !['approved','pending','submitted','overdue'].includes(i.status)).length, color: '#94A3B8' },
  ].filter(d => d.value > 0);

  // Supplier-wise batch count
  const supplierMap: Record<string, number> = {};
  for (const b of batches) {
    const s = b.supplier || 'Unknown';
    supplierMap[s] = (supplierMap[s] || 0) + 1;
  }
  const supplierChart = Object.entries(supplierMap)
    .sort(([, a], [, b]) => b - a).slice(0, 6)
    .map(([name, value]) => ({ name: name.split(' ').slice(0, 2).join(' '), value }));

  // Batch expiry distribution
  const expiryBuckets = [
    { name: 'Expired', value: batches.filter(b => (b.daysToExpiry || 999) <= 0).length, color: '#DC2626' },
    { name: '< 30 days', value: batches.filter(b => (b.daysToExpiry || 999) > 0 && (b.daysToExpiry || 999) <= 30).length, color: '#EA580C' },
    { name: '30–90 days', value: batches.filter(b => (b.daysToExpiry || 999) > 30 && (b.daysToExpiry || 999) <= 90).length, color: '#D97706' },
    { name: '90–180 days', value: batches.filter(b => (b.daysToExpiry || 999) > 90 && (b.daysToExpiry || 999) <= 180).length, color: '#CA8A04' },
    { name: '> 180 days', value: batches.filter(b => (b.daysToExpiry || 999) > 180 && (b.daysToExpiry || 999) < 999).length, color: '#16A34A' },
  ].filter(d => d.value > 0);

  const hasData = materials.length > 0;

  return (
    <div style={{ padding: '22px 24px', minHeight: '100%', background: '#EEF2F7' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0B1120', margin: 0, letterSpacing: '-0.025em' }}>MRP Dashboard</h1>
          <p style={{ fontSize: 13, color: '#64748B', margin: '3px 0 0', fontWeight: 500 }}>
            {hasData ? `${materials.length} materials · ${indents.length} indents · ${batches.length} batches` : 'No data — upload an Excel file via Import Data'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('import-data')}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="white" strokeWidth="2" strokeLinecap="round"/><polyline points="7,10 12,15 17,10" stroke="white" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
            Import Data
          </button>
        </div>
      </div>

      {!hasData && (
        <div style={{ background: 'white', border: '2px dashed #CBD5E1', borderRadius: 14, padding: '40px 24px', textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>📊</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0B1120', marginBottom: 6 }}>No data loaded yet</div>
          <div style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>Upload your Excel file to populate all modules with live data.</div>
          <button className="btn btn-primary" onClick={() => onNavigate('import-data')}>Go to Import Data</button>
        </div>
      )}

      {/* ── KPI GRID ─────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10, marginBottom: 20 }}>
        {kpis.map(kpi => (
          <div key={kpi.label} onClick={() => onNavigate(kpi.page)}
            style={{ background: 'white', border: `1px solid ${kpi.border}`, borderRadius: 12, padding: '14px 15px', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', position: 'relative', overflow: 'hidden' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 20px ${kpi.border}80`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}
          >
            <div style={{ position: 'absolute', top: 0, right: 0, width: 56, height: 56, borderRadius: '0 12px 0 56px', background: kpi.bg, opacity: 0.8 }} />
            <div style={{ position: 'relative' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: kpi.bg, border: `1px solid ${kpi.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>{kpi.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: kpi.color, lineHeight: 1, marginBottom: 4, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '-0.02em' }}>{kpi.value}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1E293B', marginBottom: 1 }}>{kpi.label}</div>
              <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>{kpi.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── ROW 2: Availability + Trend + By Type ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.3fr 1fr', gap: 14, marginBottom: 14 }}>
        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Material Availability</span>
            <span className="badge badge-info">{materials.length} materials</span>
          </div>
          {availabilityData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <defs>{availabilityData.map((d, i) => (
                    <linearGradient key={i} id={`avail-g-${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={d.color} stopOpacity={1}/><stop offset="100%" stopColor={d.color} stopOpacity={0.75}/>
                    </linearGradient>
                  ))}</defs>
                  <Pie data={availabilityData} cx="50%" cy="50%" innerRadius={46} outerRadius={70} dataKey="value" paddingAngle={3} strokeWidth={0}>
                    {availabilityData.map((_, i) => <Cell key={i} fill={`url(#avail-g-${i})`} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} materials`, '']} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 4 }}>
                {availabilityData.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>{d.name}: <strong style={{ color: '#1E293B' }}>{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </>
          ) : <EmptyChart label="Import materials data" />}
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Requirement vs Availability</span>
            <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>Monthly</span>
          </div>
          {monthlyChartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={monthlyChartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.15}/><stop offset="95%" stopColor="#1D4ED8" stopOpacity={0}/></linearGradient>
                    <linearGradient id="availGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22C55E" stopOpacity={0.15}/><stop offset="95%" stopColor="#22C55E" stopOpacity={0}/></linearGradient>
                    <linearGradient id="shortGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EF4444" stopOpacity={0.15}/><stop offset="95%" stopColor="#EF4444" stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CustomTooltip />}/>
                  <Area type="monotone" dataKey="requirement" name="Required" stroke="#1D4ED8" strokeWidth={2} fill="url(#reqGrad)" dot={{ r: 3, fill: '#1D4ED8', strokeWidth: 0 }}/>
                  <Area type="monotone" dataKey="available" name="Available" stroke="#22C55E" strokeWidth={2} fill="url(#availGrad)" dot={{ r: 3, fill: '#22C55E', strokeWidth: 0 }}/>
                  <Area type="monotone" dataKey="shortage" name="Shortage" stroke="#EF4444" strokeWidth={2} fill="url(#shortGrad)" dot={{ r: 3, fill: '#EF4444', strokeWidth: 0 }}/>
                </AreaChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: 14, marginTop: 6 }}>
                {[['Required','#1D4ED8'],['Available','#22C55E'],['Shortage','#EF4444']].map(([l, c]) => (
                  <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 16, height: 3, borderRadius: 2, background: c }} />
                    <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>{l}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <EmptyChart label="Import indents data to see trend" />}
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Inventory by Type</span>
            <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>Stock %</span>
          </div>
          {inventoryByType.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={inventoryByType} cx="50%" cy="50%" outerRadius={70} dataKey="value" paddingAngle={4} strokeWidth={0}>
                    {inventoryByType.map((_, i) => <Cell key={i} fill={inventoryByType[i].color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v}%`, '']}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 4 }}>
                {inventoryByType.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color, flexShrink: 0 }}/>
                    <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>{d.name}: <strong style={{ color: '#1E293B' }}>{d.value}%</strong></span>
                  </div>
                ))}
              </div>
            </>
          ) : <EmptyChart label="Import materials data" />}
        </div>
      </div>

      {/* ── ROW 3: Top Stock + Indent Status ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 14, marginBottom: 14 }}>
        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Top Materials by Stock Level</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('inventory')}>View All</button>
          </div>
          {topStockChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topStockChart} layout="vertical" margin={{ left: 4, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false}/>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10.5, fill: '#475569', fontWeight: 500 }} axisLine={false} tickLine={false} width={90}/>
                <Tooltip content={<CustomTooltip />}/>
                <Bar dataKey="stock" name="Present Stock" fill="#1D4ED8" radius={[0, 4, 4, 0]} barSize={14}>
                  {topStockChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Bar>
                <Bar dataKey="req" name="Required Qty" fill="#EF4444" radius={[0, 4, 4, 0]} barSize={8} opacity={0.5}/>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart label="Import materials to see stock levels" />}
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Indent Status</span>
            <span className="badge badge-info">{indents.length} total</span>
          </div>
          {indentStatusChart.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={indentStatusChart} cx="50%" cy="50%" outerRadius={68} dataKey="value" paddingAngle={3} strokeWidth={0}>
                    {indentStatusChart.map((_, i) => <Cell key={i} fill={indentStatusChart[i].color}/>)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                {indentStatusChart.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }}/>
                    <span style={{ fontSize: 11, color: '#64748B' }}>{d.name}: <strong style={{ color: '#1E293B' }}>{d.value}</strong></span>
                  </div>
                ))}
              </div>
            </>
          ) : <EmptyChart label="Import indents data" />}
        </div>
      </div>

      {/* ── ROW 4: Batch Expiry + Supplier + Monthly Trend ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 }}>
        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Batch Expiry Distribution</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('near-expiry')}>View</button>
          </div>
          {expiryBuckets.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={expiryBuckets} barSize={28} margin={{ left: -20, right: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CustomTooltip />}/>
                  <Bar dataKey="value" name="Batches" radius={[4, 4, 0, 0]}>
                    {expiryBuckets.map((d, i) => <Cell key={i} fill={d.color}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </>
          ) : <EmptyChart label="Import batch data" />}
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Top Suppliers (Batches)</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('grn')}>GRN</button>
          </div>
          {supplierChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={supplierChart} layout="vertical" margin={{ left: 4, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false}/>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} width={80}/>
                <Tooltip content={<CustomTooltip />}/>
                <Bar dataKey="value" name="Batches" fill="#0284C7" radius={[0, 4, 4, 0]} barSize={14}>
                  {supplierChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart label="Import batch data" />}
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Monthly Indents vs Sales</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('sales-orders')}>View</button>
          </div>
          {monthlyChartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={monthlyChartData} margin={{ left: -20, right: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CustomTooltip />}/>
                  <Line type="monotone" dataKey="salesOrders" name="Sales Orders" stroke="#059669" strokeWidth={2.5} dot={{ r: 3, fill: '#059669', strokeWidth: 0 }}/>
                  <Line type="monotone" dataKey="indents" name="Indents" stroke="#F97316" strokeWidth={2.5} strokeDasharray="5 3" dot={{ r: 3, fill: '#F97316', strokeWidth: 0 }}/>
                </LineChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: 14, marginTop: 4 }}>
                {[['Sales Orders','#059669'],['Indents','#F97316']].map(([l, c]) => (
                  <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 14, height: 3, borderRadius: 2, background: c }}/>
                    <span style={{ fontSize: 11, color: '#64748B' }}>{l}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <EmptyChart label="Import indents + sales orders" />}
        </div>
      </div>

      {/* ── ROW 5: Alerts + Audit log ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Critical Alerts</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('notifications')}>All Alerts</button>
          </div>
          {criticalAlerts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {criticalAlerts.map((a, ai) => (
                <div key={ai} style={{ display: 'flex', gap: 10, padding: '9px 12px', background: a.type === 'critical' ? '#FEF2F2' : '#FFF7ED', borderRadius: 9, border: `1px solid ${a.type === 'critical' ? '#FCA5A5' : '#FED7AA'}`, cursor: 'pointer' }}>
                  <span className={`dot dot-${a.type === 'critical' ? 'critical' : 'warning'}`} style={{ marginTop: 5, flexShrink: 0 }}/>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#1E293B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1, fontWeight: 500 }}>{a.time}</div>
                  </div>
                  <span className={`badge ${a.type === 'critical' ? 'badge-critical' : 'badge-warning'}`} style={{ fontSize: 10, flexShrink: 0, alignSelf: 'flex-start' }}>{a.type}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#94A3B8' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>✅</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>No critical alerts</div>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: '18px 16px' }}>
          <div className="section-header">
            <span className="section-title">Recent Audit Activity</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('audit')}>View Log</button>
          </div>
          {recentAudit.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recentAudit.map((a, i, arr) => (
                <div key={i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: i < arr.length - 1 ? '1px solid #F8FAFC' : 'none', alignItems: 'flex-start' }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: '#EFF6FF', border: '1px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>📋</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>{a.action} <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#1D4ED8' }}>{a.reference}</span></div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>{a.user} · {a.module} · {a.dateTime?.substring(0, 10)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#94A3B8' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>📋</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>No audit records yet</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
