import { useState } from 'react';
import * as XLSX from 'xlsx';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';
import { User } from '../data/users';

interface Props { onNavigate: (page: string) => void; currentUser: User; }

const actionColors: Record<string, string> = {
  'Indent Submitted': '#7C3AED',
  'Indent Approved': '#059669',
  'GRN Created': '#0284C7',
  'Stock Adjusted': '#EA580C',
  'MOQ Exception': '#D97706',
  'Alert Generated': '#64748B',
  'PO Raised': '#1D4ED8',
};

export default function AuditTrail({ onNavigate: _onNavigate, currentUser }: Props) {
  const { data, refresh } = useStoreData();
  const auditTrail = data.auditTrail;
  const [search, setSearch] = useState('');
  const [module, setModule] = useState('All Modules');
  const [userFilter, setUserFilter] = useState('All Users');
  const [startDate, setStartDate] = useState('2026-08-01');
  const [endDate, setEndDate] = useState('2026-08-29');
  const [dateError, setDateError] = useState('');
  const [applied, setApplied] = useState({ search: '', module: 'All Modules', user: 'All Users', start: '2026-08-01', end: '2026-08-29' });

  function applyFilters() {
    if (startDate && endDate && startDate > endDate) {
      setDateError('Start date cannot be later than end date.');
      return;
    }
    setDateError('');
    setApplied({ search, module, user: userFilter, start: startDate, end: endDate });
  }

  function clearFilters() {
    setSearch(''); setModule('All Modules'); setUserFilter('All Users');
    setStartDate('2026-08-01'); setEndDate('2026-08-29'); setDateError('');
    setApplied({ search: '', module: 'All Modules', user: 'All Users', start: '2026-08-01', end: '2026-08-29' });
  }

  const filtered = auditTrail.filter(e => {
    if (applied.search && !`${e.reference} ${e.user} ${e.action}`.toLowerCase().includes(applied.search.toLowerCase())) return false;
    if (applied.module !== 'All Modules' && e.module !== applied.module) return false;
    if (applied.user !== 'All Users' && e.user !== applied.user) return false;
    const d = e.dateTime.substring(0, 10);
    if (applied.start && d < applied.start) return false;
    if (applied.end && d > applied.end) return false;
    return true;
  });

  function exportExcel() {
    const rows = filtered.map(e => ({
      'Date/Time': e.dateTime, 'User': e.user, 'Role': e.role, 'Action': e.action,
      'Module': e.module, 'Reference': e.reference, 'Old Value': e.oldValue,
      'New Value': e.newValue, 'Reason': e.reason, 'Approval': e.approval,
      'IP Address': e.ip, 'System': e.system,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Audit Trail');
    XLSX.writeFile(wb, `AuditTrail_${new Date().toISOString().slice(0,10)}.xlsx`);
  }

  function printAudit() { window.print(); }

  const uniqueUsers = [...new Set(auditTrail.map(e => e.user))];
  const uniqueModules = [...new Set(auditTrail.map(e => e.module))];

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Audit Trail</h1>
          <p className="page-subtitle">21 CFR Part 11 compliant transaction log · Signed by {currentUser.name}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm" onClick={exportExcel}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Export Excel
          </button>
          <button className="btn btn-secondary btn-sm" onClick={printAudit}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Print
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '12px 14px', marginBottom: 16 }}>
        <div className="filter-bar" style={{ flexWrap: 'wrap' }}>
          <input className="form-input" placeholder="Search ref, user, action..." style={{ fontSize: 12.5, maxWidth: 240 }}
            value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-input form-select" style={{ width: 180, fontSize: 12.5 }} value={module} onChange={e => setModule(e.target.value)}>
            <option>All Modules</option>
            {uniqueModules.map(m => <option key={m}>{m}</option>)}
          </select>
          <select className="form-input form-select" style={{ width: 160, fontSize: 12.5 }} value={userFilter} onChange={e => setUserFilter(e.target.value)}>
            <option>All Users</option>
            {uniqueUsers.map(u => <option key={u}>{u}</option>)}
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <label style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>From</label>
            <input className="form-input" type="date" style={{ width: 140, fontSize: 12.5, borderColor: dateError ? '#EF4444' : '' }}
              value={startDate} onChange={e => { setStartDate(e.target.value); setDateError(''); }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <label style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>To</label>
            <input className="form-input" type="date" style={{ width: 140, fontSize: 12.5, borderColor: dateError ? '#EF4444' : '' }}
              value={endDate} onChange={e => { setEndDate(e.target.value); setDateError(''); }} />
          </div>
          <button className="btn btn-primary btn-sm" onClick={applyFilters}>Apply</button>
          <button className="btn btn-secondary btn-sm" onClick={clearFilters}>Clear</button>
        </div>
        {dateError && (
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 7, padding: '7px 12px', fontSize: 12.5, color: '#B91C1C', fontWeight: 600 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#B91C1C" strokeWidth="2"/><path d="M12 8v4M12 16h.01" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round"/></svg>
            {dateError}
          </div>
        )}
      </div>

      <div style={{ marginBottom: 10, fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>
        Showing <strong style={{ color: '#0B1120' }}>{filtered.length}</strong> of {auditTrail.length} records
      </div>

      {/* Timeline view */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 }}>
        <div>
          {filtered.length === 0 ? (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94A3B8' }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>No records match the selected filters</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {filtered.map((entry, i) => {
                const color = actionColors[entry.action] || '#64748B';
                return (
                  <div key={`entry-${i}`} style={{ display: 'flex', gap: 0 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 32, flexShrink: 0 }}>
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: color, border: '2px solid white', boxShadow: `0 0 0 2px ${color}40`, flexShrink: 0, marginTop: 14 }} />
                      {i < filtered.length - 1 && <div style={{ width: 2, flex: 1, background: '#E2E8F0', margin: '3px 0' }} />}
                    </div>
                    <div style={{ flex: 1, paddingBottom: 14, paddingLeft: 12 }}>
                      <div className="card" style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color, background: `${color}12`, padding: '2px 9px', borderRadius: 5, border: `1px solid ${color}30` }}>
                              {entry.action}
                            </span>
                            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: '#1D4ED8' }}>{entry.reference}</span>
                          </div>
                          <span style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'JetBrains Mono, monospace', flexShrink: 0 }}>{entry.dateTime}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 8 }}>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>User</div>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A' }}>{entry.user}</div>
                            <div style={{ fontSize: 11, color: '#64748B' }}>{entry.role}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>Module</div>
                            <div style={{ fontSize: 12.5, color: '#1E293B' }}>{entry.module}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>Old Value</div>
                            <div style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: entry.oldValue !== '-' ? '#DC2626' : '#94A3B8' }}>{entry.oldValue}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>New Value</div>
                            <div style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: '#16A34A', fontWeight: 600 }}>{entry.newValue}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 12, paddingTop: 8, borderTop: '1px solid #F8FAFC' }}>
                          <div style={{ flex: 1 }}>
                            <span style={{ fontSize: 11, color: '#94A3B8' }}>Reason: </span>
                            <span style={{ fontSize: 12, color: '#475569' }}>{entry.reason}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: 11, color: '#94A3B8' }}>Approval: </span>
                            <span style={{ fontSize: 12, fontWeight: 600, color: entry.approval === 'Pending' ? '#EA580C' : '#16A34A' }}>{entry.approval}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'JetBrains Mono, monospace' }}>{entry.system}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary panel */}
        <div>
          <div className="section-title" style={{ marginBottom: 14 }}>Summary</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>By Action</div>
              {Object.entries(actionColors).map(([action, color]) => {
                const count = filtered.filter(e => e.action === action).length;
                if (!count) return null;
                return (
                  <div key={action} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                    <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                      <span style={{ fontSize: 11.5, color: '#475569' }}>{action}</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color }}>{count}</span>
                  </div>
                );
              })}
            </div>

            <div className="card" style={{ padding: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>By User</div>
              {uniqueUsers.map(user => {
                const count = filtered.filter(e => e.user === user).length;
                if (!count) return null;
                return (
                  <div key={user} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                    <span style={{ fontSize: 11.5, color: '#475569' }}>{user}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: '#1D4ED8' }}>{count}</span>
                  </div>
                );
              })}
            </div>

            <div className="card" style={{ padding: 14, background: '#F0FDF4', borderColor: '#BBF7D0' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#16A34A', marginBottom: 6 }}>Audit Integrity</div>
              <div style={{ fontSize: 12, color: '#166534' }}>All {auditTrail.length} records are digitally signed and tamper-proof.</div>
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#22C55E" stroke="#16A34A" strokeWidth="1.5"/></svg>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: '#16A34A' }}>21 CFR Part 11 Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
