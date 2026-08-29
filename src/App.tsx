import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import MaterialPlanning from './pages/MaterialPlanning';
import MaterialRequisition from './pages/MaterialRequisition';
import Inventory from './pages/Inventory';
import BatchStock from './pages/BatchStock';
import MaterialMaster from './pages/MaterialMaster';
import ProductMaster from './pages/ProductMaster';
import MinimumStock from './pages/MinimumStock';
import SalesOrders from './pages/SalesOrders';
import NearExpiry from './pages/NearExpiry';
import NonMoving from './pages/NonMoving';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import AuditTrail from './pages/AuditTrail';
import PendingIndent from './pages/PendingIndent';
import MOQ from './pages/MOQ';
import UserManagement from './pages/UserManagement';
import ImportData from './pages/ImportData';
import { users as defaultUsers, User } from './data/users';
import { store, addAccessRequest } from './data/store';

export type Page = 'dashboard' | 'material-planning' | 'indent' | 'pending-indent' | 'inventory' | 'batch-stock' | 'material-master' | 'product-master' | 'moq' | 'min-stock' | 'sales-orders' | 'near-expiry' | 'non-moving' | 'grn' | 'reports' | 'notifications' | 'audit' | 'user-management' | 'import-data';

interface ImportedSheet { name: string; rows: Record<string, unknown>[]; cols: string[] }

function AccessDeniedImport({ pageName, pageKey, currentUser }: { pageName: string; pageKey: string; currentUser: User }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [sheets, setSheets] = useState<ImportedSheet[]>([]);
  const [activeSheet, setActiveSheet] = useState(0);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestReason, setRequestReason] = useState('');
  const [requestSent, setRequestSent] = useState(false);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true); setError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const parsed: ImportedSheet[] = wb.SheetNames.map(n => {
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[n]);
          const cols = rows.length > 0 ? Object.keys(rows[0]) : [];
          return { name: n, rows, cols };
        });
        setSheets(parsed);
        setActiveSheet(0);
      } catch {
        setError('Could not read file. Please upload a valid .xlsx or .csv file.');
      }
      setImporting(false);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  }

  const current = sheets[activeSheet];

  return (
    <div style={{ padding: '28px 28px', minHeight: '100%', background: '#EEF2F7' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#FEF2F2', border: '1.5px solid #FCA5A5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="#DC2626" strokeWidth="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke="#DC2626" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0B1120', margin: 0, letterSpacing: '-0.025em' }}>{pageName}</h1>
          </div>
          <p style={{ fontSize: 13, color: '#64748B', margin: 0, fontWeight: 500 }}>
            You don't have access to this module's live data. Upload an Excel file to view and work with your data.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-secondary"
            onClick={() => setShowRequestModal(true)}
            style={{ whiteSpace: 'nowrap' }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.04 1.18 2 2 0 012 .02h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.9.3 1.84.5 2.81.7A2 2 0 0122 14.92z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>
            Request Access
          </button>
          <button
            className="btn btn-primary"
            onClick={() => fileRef.current?.click()}
            disabled={importing}
            style={{ whiteSpace: 'nowrap' }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {importing ? 'Reading file...' : 'Import Excel / CSV'}
          </button>
        </div>
        <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={handleFile} />
      </div>

      {/* Request Access Modal */}
      {showRequestModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => { setShowRequestModal(false); setRequestSent(false); setRequestReason(''); }}>
          <div style={{ background: 'white', borderRadius: 16, width: '100%', maxWidth: 460, boxShadow: '0 24px 48px rgba(0,0,0,0.2)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', background: 'linear-gradient(135deg, #EFF6FF, #F5F3FF)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'white', border: '1.5px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round"/><circle cx="9" cy="7" r="4" stroke="#1D4ED8" strokeWidth="2"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round"/></svg>
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#0B1120' }}>Request Module Access</div>
                  <div style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>Your request will be sent to the Super Admin</div>
                </div>
              </div>
            </div>
            <div style={{ padding: '20px 24px' }}>
              {requestSent ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#ECFDF5', border: '2px solid #6EE7B7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#0B1120', marginBottom: 6 }}>Request Sent!</div>
                  <div style={{ fontSize: 13, color: '#64748B' }}>The Super Admin has been notified. You will receive access once approved.</div>
                  <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => { setShowRequestModal(false); setRequestSent(false); setRequestReason(''); }}>Done</button>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 10, padding: '10px 14px', fontSize: 12.5, color: '#92400E', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 1 }}><rect x="3" y="11" width="18" height="11" rx="2" stroke="#D97706" strokeWidth="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke="#D97706" strokeWidth="2" strokeLinecap="round"/></svg>
                      <span>You need permission from the Super Admin to access <strong>{pageName}</strong>.</span>
                    </div>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>Reason for Access Request</label>
                    <textarea
                      value={requestReason}
                      onChange={e => setRequestReason(e.target.value)}
                      placeholder="Briefly describe why you need access to this module..."
                      rows={4}
                      style={{ width: '100%', border: '1.5px solid #E2E8F0', borderRadius: 8, padding: '10px 12px', fontSize: 13, color: '#0F172A', resize: 'vertical', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}
                      onFocus={e => { e.currentTarget.style.borderColor = '#1D4ED8'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = '#E2E8F0'; }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button className="btn btn-secondary" onClick={() => { setShowRequestModal(false); setRequestReason(''); }}>Cancel</button>
                    <button className="btn btn-primary" disabled={!requestReason.trim()} onClick={() => {
                      addAccessRequest(currentUser.id, currentUser.name, currentUser.role, pageKey, pageName, requestReason);
                      setRequestSent(true);
                    }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><line x1="22" y1="2" x2="11" y2="13" stroke="white" strokeWidth="2" strokeLinecap="round"/><polygon points="22,2 15,22 11,13 2,9" stroke="white" strokeWidth="2" strokeLinejoin="round" fill="none"/></svg>
                      Send Request
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#B91C1C', display: 'flex', gap: 8 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10" stroke="#B91C1C" strokeWidth="2"/><path d="M12 8v4M12 16h.01" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round"/></svg>
          {error}
        </div>
      )}

      {/* Empty state */}
      {sheets.length === 0 && !importing && (
        <div
          style={{ border: '2.5px dashed #CBD5E1', borderRadius: 16, padding: '60px 40px', textAlign: 'center', background: 'white', cursor: 'pointer', transition: 'border-color 0.15s' }}
          onClick={() => fileRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { const dt = new DataTransfer(); dt.items.add(f); if (fileRef.current) { fileRef.current.files = dt.files; handleFile({ target: fileRef.current } as React.ChangeEvent<HTMLInputElement>); } } }}
        >
          <div style={{ width: 60, height: 60, borderRadius: 14, background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)', border: '1.5px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#1D4ED8" strokeWidth="1.8"/><polyline points="14,2 14,8 20,8" stroke="#1D4ED8" strokeWidth="1.8"/><line x1="16" y1="13" x2="8" y2="13" stroke="#1D4ED8" strokeWidth="1.8" strokeLinecap="round"/><line x1="16" y1="17" x2="8" y2="17" stroke="#1D4ED8" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#0B1120', marginBottom: 6 }}>Drop your Excel file here</div>
          <div style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>Supports .xlsx, .xls, and .csv files. All sheets will be imported.</div>
          <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            {['.xlsx', '.xls', '.csv'].map(ext => (
              <span key={ext} style={{ fontSize: 11.5, fontFamily: 'JetBrains Mono, monospace', background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 6, padding: '3px 10px', color: '#475569', fontWeight: 600 }}>{ext}</span>
            ))}
          </div>
        </div>
      )}

      {/* Loaded data */}
      {sheets.length > 0 && current && (
        <div>
          {/* Sheet tabs */}
          {sheets.length > 1 && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, overflowX: 'auto', paddingBottom: 4 }}>
              {sheets.map((s, i) => (
                <button key={i} onClick={() => setActiveSheet(i)} style={{
                  padding: '5px 14px', borderRadius: 8, border: '1.5px solid ' + (activeSheet === i ? '#1D4ED8' : '#DDE3ED'),
                  background: activeSheet === i ? '#EFF6FF' : 'white', color: activeSheet === i ? '#1D4ED8' : '#475569',
                  fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
                }}>
                  {s.name} <span style={{ fontSize: 11, opacity: 0.7 }}>({s.rows.length})</span>
                </button>
              ))}
            </div>
          )}

          {/* Summary strip */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            {[
              { label: 'Sheet', value: current.name },
              { label: 'Rows', value: current.rows.length },
              { label: 'Columns', value: current.cols.length },
              { label: 'Total Sheets', value: sheets.length },
            ].map(k => (
              <div key={k.label} style={{ background: 'white', border: '1px solid #DDE3ED', borderRadius: 10, padding: '8px 14px', display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#0B1120', fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</span>
              </div>
            ))}
            <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => { setSheets([]); setActiveSheet(0); }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><polyline points="3,6 5,6 21,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              Clear
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => fileRef.current?.click()}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M17 8l-5-5-5 5M12 3v12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
              Replace File
            </button>
          </div>

          {/* Column chips */}
          <div style={{ background: 'white', border: '1px solid #DDE3ED', borderRadius: 10, padding: '10px 14px', marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Columns detected</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {current.cols.map(col => (
                <span key={col} style={{ fontSize: 11.5, fontFamily: 'JetBrains Mono, monospace', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, padding: '3px 10px', color: '#1D4ED8', fontWeight: 600 }}>{col}</span>
              ))}
            </div>
          </div>

          {/* Data table */}
          <div className="card" style={{ overflow: 'auto', maxHeight: 480 }}>
            <table className="data-table" style={{ minWidth: current.cols.length * 130 }}>
              <thead>
                <tr>
                  <th style={{ width: 46, textAlign: 'center', color: '#94A3B8' }}>#</th>
                  {current.cols.map(col => <th key={col}>{col}</th>)}
                </tr>
              </thead>
              <tbody>
                {current.rows.slice(0, 200).map((row, ri) => (
                  <tr key={ri}>
                    <td style={{ textAlign: 'center', color: '#CBD5E1', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>{ri + 1}</td>
                    {current.cols.map(col => (
                      <td key={col} style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: typeof row[col] === 'number' ? 'JetBrains Mono, monospace' : undefined, color: typeof row[col] === 'number' ? '#1D4ED8' : undefined }}>
                        {row[col] == null ? <span style={{ color: '#CBD5E1' }}>—</span> : String(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {current.rows.length > 200 && (
              <div style={{ padding: '10px 16px', fontSize: 12, color: '#94A3B8', borderTop: '1px solid #F1F5F9', textAlign: 'center' }}>
                Showing 200 of {current.rows.length} rows
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [userList, setUserList] = useState<User[]>(defaultUsers);
  const [dataVersion, setDataVersion] = useState(0);

  if (!currentUser) {
    return <Login onLogin={(user) => setCurrentUser(user)} users={userList} />;
  }

  function navigate(page: string) {
    setCurrentPage(page as Page);
  }

  function canAccess(page: string): boolean {
    if (currentUser!.role === 'super_admin') return true;
    if (currentUser!.modules.includes(page)) return true;
    return (store.userModuleOverrides?.[currentUser!.id] || []).includes(page);
  }

  const pageNames: Record<string, string> = {
    'material-planning': 'Material Planning', 'indent': 'Material Requisition',
    'pending-indent': 'Pending Indents', 'inventory': 'Inventory / Stock',
    'batch-stock': 'Batch-Wise Stock', 'material-master': 'Material Master',
    'product-master': 'Product Master', 'moq': 'MOQ Management',
    'min-stock': 'Min Stock / Reorder', 'sales-orders': 'Sales Orders',
    'near-expiry': 'Near-Expiry Materials', 'non-moving': 'Non-Moving Materials',
    'reports': 'Reports', 'notifications': 'Notifications',
    'audit': 'Audit Trail', 'user-management': 'User Management',
    'import-data': 'Import Data',
  };

  function renderPage() {
    const page = currentPage === 'grn' ? 'batch-stock' : currentPage;
    if (!canAccess(page)) return <AccessDeniedImport pageName={pageNames[page] || page} pageKey={page} currentUser={currentUser!} />;

    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={navigate} currentUser={currentUser!} />;
      case 'material-planning': return <MaterialPlanning onNavigate={navigate} />;
      case 'indent': return <MaterialRequisition onNavigate={navigate} />;
      case 'pending-indent': return <PendingIndent onNavigate={navigate} />;
      case 'inventory': return <Inventory onNavigate={navigate} />;
      case 'batch-stock': return <BatchStock onNavigate={navigate} />;
      case 'material-master': return <MaterialMaster onNavigate={navigate} />;
      case 'product-master': return <ProductMaster onNavigate={navigate} />;
      case 'moq': return <MOQ onNavigate={navigate} />;
      case 'min-stock': return <MinimumStock onNavigate={navigate} />;
      case 'sales-orders': return <SalesOrders onNavigate={navigate} />;
      case 'near-expiry': return <NearExpiry onNavigate={navigate} />;
      case 'non-moving': return <NonMoving onNavigate={navigate} />;
      case 'reports': return <Reports onNavigate={navigate} />;
      case 'notifications': return <Notifications onNavigate={navigate} />;
      case 'audit': return <AuditTrail onNavigate={navigate} currentUser={currentUser!} />;
      case 'user-management': return <UserManagement currentUser={currentUser!} userList={userList} onUpdateUsers={setUserList} />;
      case 'import-data': return <ImportData onDataImported={() => setDataVersion(v => v + 1)} />;
      default: return <Dashboard onNavigate={navigate} currentUser={currentUser!} />;
    }
  }

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={page => setCurrentPage(page as Page)}
      currentUser={currentUser}
      onLogout={() => { setCurrentUser(null); setCurrentPage('dashboard'); }}
    >
      <div key={dataVersion} style={{ height: '100%' }}>
        {renderPage()}
      </div>
    </Layout>
  );
}
