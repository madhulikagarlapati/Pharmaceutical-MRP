import { useState } from 'react';
import { store } from '../data/store';
import anagaLogo from '../imports/WhatsApp_Image_2026-08-29_at_2.03.19_PM.jpeg';
import { User, roleLabels, getPasswordDaysLeft } from '../data/users';

type Page = 'dashboard' | 'material-planning' | 'indent' | 'pending-indent' | 'inventory' | 'batch-stock' | 'material-master' | 'product-master' | 'moq' | 'min-stock' | 'sales-orders' | 'near-expiry' | 'non-moving' | 'grn' | 'reports' | 'notifications' | 'audit' | 'user-management' | 'import-data';

interface LayoutProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  children: React.ReactNode;
  currentUser: User;
  onLogout: () => void;
}

const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/></svg> },
  { key: 'material-planning', label: 'Material Planning', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M9 17H5a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><polyline points="9,11 12,14 22,4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M21 15v6M18 18h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'indent', label: 'Material Requisition', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="1.8"/><polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="1.8"/><line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'pending-indent', label: 'Pending Indents', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8"/><polyline points="12,6 12,12 16,14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { key: 'inventory', label: 'Inventory / Stock', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" stroke="currentColor" strokeWidth="1.8"/></svg> },
  { key: 'batch-stock', label: 'Batch-Wise Stock', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg> },
  { key: 'material-master', label: 'Material Master', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.8"/></svg> },
  { key: 'product-master', label: 'Product Master', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg> },
  { key: 'moq', label: 'MOQ Management', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg> },
  { key: 'min-stock', label: 'Min Stock / Reorder', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="22,12 18,12 15,21 9,3 6,12 2,12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { key: 'sales-orders', label: 'Sales Orders', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.8"/><line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.8"/><path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'near-expiry', label: 'Near-Expiry Materials', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8"/><polyline points="12,6 12,12 16,14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { key: 'non-moving', label: 'Non-Moving Materials', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'grn', label: 'GRN / Procurement', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="9,11 12,14 22,4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'reports', label: 'Reports', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="1.8"/><polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="1.8"/><line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'notifications', label: 'Notifications', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="1.8"/><path d="M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'audit', label: 'Audit Trail', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg> },
  { key: 'user-management', label: 'User Management', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.8"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { key: 'import-data', label: 'Import Data', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><polyline points="7,10 12,15 17,10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg> },
] as const;

const navSections = [
  { title: 'Planning', keys: ['dashboard', 'material-planning', 'indent', 'pending-indent'] },
  { title: 'Inventory', keys: ['inventory', 'batch-stock', 'min-stock', 'near-expiry', 'non-moving'] },
  { title: 'Masters', keys: ['material-master', 'product-master', 'moq'] },
  { title: 'Operations', keys: ['sales-orders', 'grn', 'reports'] },
  { title: 'System', keys: ['notifications', 'audit', 'user-management', 'import-data'] },
];

export default function Layout({ currentPage, onNavigate, children, currentUser, onLogout }: LayoutProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const notifData = store.notifications;
  const unread = notifData.filter(n => !n.read).length;
  const pwDaysLeft = getPasswordDaysLeft(currentUser);
  const pwExpirySoon = pwDaysLeft <= 14;

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#EEF2F7', fontFamily: "'Plus Jakarta Sans', sans-serif", overflow: 'hidden' }}>

      {/* ── SIDEBAR ─────────────────────────────── */}
      <aside className="sidebar-scroll" style={{ width: 228, background: '#080F1E', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto', overflowX: 'hidden' }}>

        {/* Logo */}
        <div style={{ padding: '16px 14px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src={anagaLogo}
              alt="ANAGA Software Solutions"
              style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 8, background: 'white', padding: 2, flexShrink: 0 }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em', lineHeight: 1.2 }}>ANAGA MRP</div>
              <div style={{ fontSize: 10, color: '#3B5280', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: 1 }}>Pharma ERP</div>
            </div>
          </div>
        </div>

        {/* Nav sections */}
        <nav style={{ padding: '10px 8px', flex: 1 }}>
          {navSections.map(section => {
            const sectionItems = navItems.filter(item => section.keys.includes(item.key));
            return (
              <div key={section.title} style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 9.5, fontWeight: 700, color: '#2A3D5A', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '8px 11px 4px' }}>
                  {section.title}
                </div>
                {sectionItems.map(item => (
                  <div
                    key={item.key}
                    className={`sidebar-item ${currentPage === item.key ? 'active' : ''}`}
                    onClick={() => onNavigate(item.key as Page)}
                  >
                    {item.icon}
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.key === 'notifications' && unread > 0 ? (
                      <span style={{ background: '#EF4444', color: 'white', fontSize: 9.5, fontWeight: 700, padding: '1px 6px', borderRadius: 10, lineHeight: 1.7 }}>
                        {unread}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            );
          })}
        </nav>

        {/* User area + Logout */}
        <div style={{ padding: '10px 10px 12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {pwExpirySoon && (
            <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 7, padding: '6px 10px', marginBottom: 8, fontSize: 10.5, color: '#FCA5A5', fontWeight: 600 }}>
              ⚠️ Password expires in {pwDaysLeft} days
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', marginBottom: 6, cursor: 'pointer' }}
            onClick={() => onNavigate('user-management')}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #1D4ED8, #2563EB)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5, fontWeight: 800, color: 'white', flexShrink: 0 }}>
              {currentUser.avatar}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#E2E8F0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.name}</div>
              <div style={{ fontSize: 10, color: '#3B5280', fontWeight: 500 }}>{roleLabels[currentUser.role]}</div>
            </div>
          </div>
          {/* Logout button */}
          <button
            onClick={onLogout}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '7px 12px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700, color: '#FCA5A5', transition: 'all 0.15s', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.18)'; (e.currentTarget as HTMLElement).style.color = '#FEE2E2'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'; (e.currentTarget as HTMLElement).style.color = '#FCA5A5'; }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── MAIN ────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Header */}
        <header style={{
          background: 'white',
          borderBottom: '1px solid #DDE3ED',
          padding: '0 20px',
          height: 54,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexShrink: 0,
          zIndex: 10,
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
          {/* Search */}
          <div style={{ flex: 1, maxWidth: 400, position: 'relative' }}>
            <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2.2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>
            <input
              className="form-input"
              placeholder="Search materials, batches, orders..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
              style={{ paddingLeft: 32, fontSize: 12.5, background: '#F4F7FB', border: '1.5px solid #DDE3ED', height: 34 }}
            />
            {searchOpen && query && (
              <div style={{ position: 'absolute', top: '110%', left: 0, right: 0, background: 'white', border: '1.5px solid #DDE3ED', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 50, overflow: 'hidden' }}>
                {['RM-0001 — Paracetamol API', 'IND-2026-0045 — Indent', 'SO-2026-10245 — Sales Order'].filter(s => s.toLowerCase().includes(query.toLowerCase())).map(r => (
                  <div key={r} style={{ padding: '9px 14px', fontSize: 12.5, color: '#1E293B', cursor: 'pointer', borderBottom: '1px solid #F4F7FB' }} onMouseDown={() => setQuery('')}>
                    {r}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Plant selector */}
          <select className="form-input form-select" defaultValue="Plant — Hyderabad" style={{ width: 154, fontSize: 12, background: '#F4F7FB', height: 34, border: '1.5px solid #DDE3ED' }}>
            <option>All Plants</option>
            <option>Plant — Hyderabad</option>
            <option>Plant — Pune</option>
          </select>

          {/* Date */}
          <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 500, whiteSpace: 'nowrap', paddingLeft: 4 }}>29 Aug 2026</span>

          <div style={{ width: 1, height: 24, background: '#E2E8F0', flexShrink: 0 }} />

          {/* Notifications */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              style={{ background: unread ? '#FEF2F2' : '#F4F7FB', border: `1.5px solid ${unread ? '#FECACA' : '#DDE3ED'}`, borderRadius: 8, padding: '5px 8px', cursor: 'pointer', color: unread ? '#DC2626' : '#475569', position: 'relative', display: 'flex', alignItems: 'center' }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2"/><path d="M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              {unread > 0 && (
                <span style={{ position: 'absolute', top: -5, right: -5, background: '#EF4444', color: 'white', fontSize: 9, fontWeight: 800, width: 17, height: 17, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white' }}>{unread}</span>
              )}
            </button>
            {notifOpen && (
              <div style={{ position: 'absolute', right: 0, top: '115%', width: 350, background: 'white', border: '1.5px solid #DDE3ED', borderRadius: 12, boxShadow: '0 12px 36px rgba(0,0,0,0.12)', zIndex: 50, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 800, color: '#0B1120' }}>Notifications</span>
                  <span style={{ fontSize: 12, color: '#3B82F6', cursor: 'pointer', fontWeight: 600 }} onClick={() => { setNotifOpen(false); onNavigate('notifications'); }}>View all →</span>
                </div>
                {notifData.slice(0, 5).map((n, ni) => (
                  <div key={`ln-${ni}`} style={{ padding: '10px 16px', borderBottom: '1px solid #F8FAFC', background: n.read ? 'white' : '#FAFCFF', cursor: 'pointer' }} onClick={() => { setNotifOpen(false); onNavigate('notifications'); }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <span className={`dot dot-${n.type === 'info' ? 'info' : n.type === 'critical' ? 'critical' : n.type === 'warning' ? 'warning' : 'monitoring'}`} style={{ marginTop: 4, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1E293B' }}>{n.title}</div>
                        <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2, lineHeight: 1.4 }}>{n.message.substring(0, 75)}…</div>
                        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4, fontWeight: 500 }}>{n.time}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending approvals */}
          <button style={{ background: '#FFF7ED', border: '1.5px solid #FED7AA', borderRadius: 8, padding: '5px 11px', cursor: 'pointer', fontSize: 12, color: '#B45309', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M9 11l3 3L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            3 Pending
          </button>

          <div style={{ width: 1, height: 24, background: '#E2E8F0', flexShrink: 0 }} />

          {/* User menu */}
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', padding: '4px 8px', borderRadius: 8, transition: 'background 0.15s' }}
              onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #1D4ED8, #2563EB)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: 'white', flexShrink: 0 }}>
                {currentUser.avatar}
              </div>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0B1120', lineHeight: 1.2 }}>{currentUser.name}</div>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>{roleLabels[currentUser.role]}</div>
              </div>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ color: '#94A3B8' }}><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            {userMenuOpen && (
              <div style={{ position: 'absolute', right: 0, bottom: '110%', width: 200, background: 'white', border: '1.5px solid #DDE3ED', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 50, overflow: 'hidden' }}>
                <div style={{ padding: '10px 14px', borderBottom: '1px solid #F1F5F9', background: '#F8FAFC' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0B1120' }}>{currentUser.name}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{currentUser.email}</div>
                </div>
                <div style={{ padding: 6 }}>
                  <div style={{ padding: '7px 10px', fontSize: 12.5, color: '#374151', cursor: 'pointer', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}
                    onClick={() => { setUserMenuOpen(false); onNavigate('user-management'); }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="#374151" strokeWidth="2"/><circle cx="12" cy="7" r="4" stroke="#374151" strokeWidth="2"/></svg>
                    My Profile
                  </div>
                  <div style={{ padding: '8px 10px', fontSize: 12.5, color: 'white', cursor: 'pointer', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, background: 'linear-gradient(135deg,#EF4444,#DC2626)', fontWeight: 700 }}
                    onClick={() => { setUserMenuOpen(false); onLogout(); }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    Sign Out
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
