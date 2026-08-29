import { useState } from 'react';
import { User, Role, roleLabels, roleColors, getPasswordDaysLeft, generatePasswordSuggestions } from '../data/users';
import { store, resolveAccessRequest, AccessRequest } from '../data/store';
import { useStoreData } from '../hooks/useStoreData';

interface Props {
  currentUser: User;
  userList: User[];
  onUpdateUsers: (users: User[]) => void;
}

const allModuleOptions = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'material-planning', label: 'Material Planning' },
  { key: 'indent', label: 'Material Requisition' },
  { key: 'pending-indent', label: 'Pending Indents' },
  { key: 'inventory', label: 'Inventory / Stock' },
  { key: 'batch-stock', label: 'Batch-Wise Stock' },
  { key: 'moq', label: 'MOQ Management' },
  { key: 'min-stock', label: 'Min Stock / Reorder' },
  { key: 'near-expiry', label: 'Near-Expiry Materials' },
  { key: 'non-moving', label: 'Non-Moving Materials' },
  { key: 'sales-orders', label: 'Sales Orders' },
  { key: 'material-master', label: 'Material Master' },
  { key: 'product-master', label: 'Product Master' },
  { key: 'reports', label: 'Reports' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'audit', label: 'Audit Trail' },
  { key: 'user-management', label: 'User Management' },
];

const roles: Role[] = ['super_admin', 'planning_manager', 'qa_manager', 'stores_manager', 'production_manager', 'procurement_officer', 'viewer'];

const emptyNew: Omit<User, 'id'> = {
  name: '', username: '', email: '', password: '', role: 'viewer',
  department: '', plant: 'Plant — Hyderabad', avatar: '',
  active: true, lastLogin: '-', passwordCreated: '2026-08-29',
  passwordExpiryDays: 90, passwordHistory: [], permissions: [],
  modules: ['dashboard', 'reports', 'notifications'],
};

export default function UserManagement({ currentUser, userList, onUpdateUsers }: Props) {
  const [editUser, setEditUser] = useState<User | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState<Omit<User, 'id'>>({ ...emptyNew });
  const [showPwSuggestions, setShowPwSuggestions] = useState(false);
  const [pwSuggestions] = useState(generatePasswordSuggestions());
  const [notification, setNotification] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showChangePw, setShowChangePw] = useState<User | null>(null);
  const [newPw, setNewPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [moduleUser, setModuleUser] = useState<User | null>(null);
  const [viewUser, setViewUser] = useState<User | null>(null);

  const { refresh } = useStoreData();
  const [activeTab, setActiveTab] = useState<'users' | 'requests'>('users');
  const accessRequests: AccessRequest[] = store.accessRequests || [];
  const pendingRequests = accessRequests.filter(r => r.status === 'pending');

  const isAdmin = currentUser.role === 'super_admin';
  function showNotif(msg: string) { setNotification(msg); setTimeout(() => setNotification(''), 3000); }

  function toggleActive(id: string) {
    if (!isAdmin) return;
    onUpdateUsers(userList.map(u => u.id === id ? { ...u, active: !u.active } : u));
    showNotif('User status updated.');
  }

  function deleteUser(id: string) {
    if (!isAdmin || id === currentUser.id) return;
    onUpdateUsers(userList.filter(u => u.id !== id));
    showNotif('User removed.');
  }

  function saveEdit() {
    if (!editUser) return;
    onUpdateUsers(userList.map(u => u.id === editUser.id ? editUser : u));
    setEditUser(null);
    showNotif('User updated successfully.');
  }

  function addUser() {
    if (!newUser.name || !newUser.email || !newUser.password) return;
    const id = 'USR-' + String(userList.length + 1).padStart(3, '0');
    const avatar = newUser.name.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    onUpdateUsers([...userList, { ...newUser, id, avatar }]);
    setShowAdd(false);
    setNewUser({ ...emptyNew });
    showNotif('User added successfully.');
  }

  function changePassword() {
    if (!showChangePw) return;
    if (newPw.length < 8) { setPwError('Password must be at least 8 characters.'); return; }
    if (!/[A-Z]/.test(newPw)) { setPwError('Password must contain at least one uppercase letter.'); return; }
    if (!/[0-9]/.test(newPw)) { setPwError('Password must contain at least one number.'); return; }
    if (!/[^A-Za-z0-9]/.test(newPw)) { setPwError('Password must contain at least one special character (@#$!).'); return; }
    if (showChangePw.passwordHistory.includes(newPw)) { setPwError('Cannot reuse a previous password.'); return; }
    const updated = userList.map(u => u.id === showChangePw.id
      ? { ...u, password: newPw, passwordCreated: '2026-08-29', passwordHistory: [...u.passwordHistory, u.password] }
      : u
    );
    onUpdateUsers(updated);
    setShowChangePw(null);
    setNewPw('');
    setPwError('');
    showNotif('Password changed successfully.');
  }

  function toggleModule(user: User, key: string) {
    const mods = user.modules.includes(key) ? user.modules.filter(m => m !== key) : [...user.modules, key];
    setEditUser({ ...user, modules: mods });
  }

  return (
    <div style={{ padding: '20px 24px' }}>
      {notification && (
        <div style={{ position: 'fixed', top: 20, right: 24, background: '#0F172A', color: 'white', borderRadius: 10, padding: '12px 18px', fontSize: 13, fontWeight: 600, zIndex: 1000, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          {notification}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage user accounts, roles, module access, and password policies</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
            Add User
          </button>
        )}
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, borderBottom: '2px solid #F1F5F9', paddingBottom: 0 }}>
        {[
          { key: 'users', label: 'Users', count: userList.length },
          { key: 'requests', label: 'Access Requests', count: pendingRequests.length, urgent: pendingRequests.length > 0 },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as 'users' | 'requests')}
            style={{
              padding: '8px 16px', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 13, fontWeight: 700,
              color: activeTab === tab.key ? '#1D4ED8' : '#64748B',
              borderBottom: `2px solid ${activeTab === tab.key ? '#1D4ED8' : 'transparent'}`,
              marginBottom: -2, display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {tab.label}
            {(tab.count > 0) && (
              <span style={{ background: tab.urgent ? '#EF4444' : '#E2E8F0', color: tab.urgent ? 'white' : '#475569', fontSize: 10, fontWeight: 800, padding: '1px 6px', borderRadius: 100 }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Access Requests Panel */}
      {activeTab === 'requests' && (
        <div>
          {accessRequests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 24px', color: '#94A3B8' }}>
              <div style={{ fontSize: 40, marginBottom: 14 }}>🔒</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>No Access Requests</div>
              <div style={{ fontSize: 13 }}>When users request access to restricted modules, their requests will appear here.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {accessRequests.map((req, i) => (
                <div key={i} style={{ background: req.status === 'pending' ? '#FFFBEB' : req.status === 'approved' ? '#F0FDF4' : '#FEF2F2', border: `1px solid ${req.status === 'pending' ? '#FCD34D' : req.status === 'approved' ? '#6EE7B7' : '#FCA5A5'}`, borderRadius: 12, padding: '16px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#0B1120', marginBottom: 3 }}>
                        <span style={{ color: '#1D4ED8' }}>{req.userName}</span>
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#64748B' }}> ({req.userRole})</span>
                        {' '} requesting access to {' '}
                        <span style={{ fontWeight: 700, color: '#7C3AED' }}>{req.pageName}</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#94A3B8' }}>Requested: {req.requestedAt}</div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 100, background: req.status === 'pending' ? '#FEF3C7' : req.status === 'approved' ? '#D1FAE5' : '#FEE2E2', color: req.status === 'pending' ? '#B45309' : req.status === 'approved' ? '#047857' : '#B91C1C', flexShrink: 0 }}>
                      {req.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#374151', background: 'rgba(255,255,255,0.7)', borderRadius: 8, padding: '8px 12px', marginBottom: req.status === 'pending' && isAdmin ? 12 : 0 }}>
                    <strong>Reason:</strong> {req.reason}
                  </div>
                  {req.status === 'pending' && isAdmin && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => { resolveAccessRequest(req.id, true, currentUser.name); refresh(); showNotif(`Access granted to ${req.userName} for ${req.pageName}`); }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Approve Access
                      </button>
                      <button className="btn btn-secondary btn-sm" style={{ borderColor: '#FCA5A5', color: '#DC2626' }} onClick={() => { resolveAccessRequest(req.id, false, currentUser.name); refresh(); showNotif(`Access denied for ${req.userName}`); }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                        Deny
                      </button>
                    </div>
                  )}
                  {req.status !== 'pending' && (
                    <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>
                      {req.status === 'approved' ? '✅' : '❌'} Resolved by {req.resolvedBy} · {req.resolvedAt}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (<>
      {/* KPI strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Users', value: userList.length, color: '#1D4ED8', border: '#BFDBFE' },
          { label: 'Active', value: userList.filter(u => u.active).length, color: '#059669', border: '#6EE7B7' },
          { label: 'Inactive', value: userList.filter(u => !u.active).length, color: '#DC2626', border: '#FCA5A5' },
          { label: 'Pw Expiring Soon', value: userList.filter(u => getPasswordDaysLeft(u) <= 14).length, color: '#B45309', border: '#FCD34D' },
        ].map(k => (
          <div key={k.label} style={{ background: 'white', border: '1px solid ' + k.border, borderRadius: 12, padding: '12px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 12, color: '#475569', marginTop: 3, fontWeight: 600 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* User table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Username / Email</th>
              <th>Role</th>
              <th>Department</th>
              <th>Last Login</th>
              <th>Password Expiry</th>
              <th>Module Access</th>
              <th>Status</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {userList.map(u => {
              const daysLeft = getPasswordDaysLeft(u);
              const expirySoon = daysLeft <= 14;
              return (
                <tr key={u.id} style={{ background: !u.active ? '#FAFAFA' : 'white', opacity: !u.active ? 0.75 : 1 }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #1D4ED8, #2563EB)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'white', flexShrink: 0 }}>
                        {u.avatar}
                      </div>
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0B1120' }}>{u.name}</div>
                        <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'JetBrains Mono, monospace' }}>{u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12, color: '#1D4ED8', fontWeight: 600 }}>{u.username}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{u.email}</div>
                  </td>
                  <td>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: roleColors[u.role], background: roleColors[u.role] + '12', padding: '2px 8px', borderRadius: 6, border: '1px solid ' + roleColors[u.role] + '30' }}>
                      {roleLabels[u.role]}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: '#475569' }}>{u.department}</td>
                  <td style={{ fontSize: 11.5, color: '#64748B', fontFamily: 'JetBrains Mono, monospace' }}>{u.lastLogin}</td>
                  <td>
                    <div style={{ fontSize: 12, fontWeight: 700, color: daysLeft <= 0 ? '#DC2626' : expirySoon ? '#D97706' : '#059669', fontFamily: 'JetBrains Mono, monospace' }}>
                      {daysLeft <= 0 ? 'Expired' : daysLeft + 'd left'}
                    </div>
                    {expirySoon && daysLeft > 0 && <div style={{ fontSize: 10.5, color: '#D97706' }}>Expiring soon</div>}
                  </td>
                  <td>
                    <span className="badge badge-info" style={{ fontSize: 10.5 }}>{u.modules.length} modules</span>
                  </td>
                  <td>
                    <span className={`badge ${u.active ? 'badge-success' : 'badge-neutral'}`}>{u.active ? 'Active' : 'Inactive'}</span>
                  </td>
                  {isAdmin && (
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setViewUser(u)}>View</button>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 10.5 }} onClick={() => setEditUser({ ...u })}>Edit</button>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => setModuleUser(u)}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                          Modules
                        </button>
                        <button className="btn btn-secondary btn-sm" style={{ fontSize: 10.5 }} onClick={() => { setShowChangePw(u); setNewPw(''); setPwError(''); }}>Pw</button>
                        <button className="btn btn-sm" style={{ fontSize: 10.5, background: u.active ? '#FFF7ED' : '#ECFDF5', color: u.active ? '#B45309' : '#059669', border: '1px solid ' + (u.active ? '#FCD34D' : '#6EE7B7'), cursor: 'pointer' }} onClick={() => toggleActive(u.id)}>
                          {u.active ? 'Deactivate' : 'Activate'}
                        </button>
                        {u.id !== currentUser.id && (
                          <button className="btn btn-danger btn-sm" style={{ fontSize: 10.5 }} onClick={() => deleteUser(u.id)}>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><polyline points="3,6 5,6 21,6" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </>)}

      {/* Edit User modal */}
      {editUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 640, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Edit User — {editUser.name}</h2>
              <button onClick={() => setEditUser(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94A3B8' }}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              <div>
                <label className="form-label">Full Name</label>
                <input className="form-input" value={editUser.name} onChange={e => setEditUser({ ...editUser, name: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Role</label>
                <select className="form-input form-select" value={editUser.role} onChange={e => setEditUser({ ...editUser, role: e.target.value as Role })}>
                  {roles.map(r => <option key={r} value={r}>{roleLabels[r]}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Department</label>
                <input className="form-input" value={editUser.department} onChange={e => setEditUser({ ...editUser, department: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Password Expiry (days)</label>
                <input className="form-input" type="number" value={editUser.passwordExpiryDays} onChange={e => setEditUser({ ...editUser, passwordExpiryDays: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label className="form-label" style={{ marginBottom: 8 }}>Module Access</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {allModuleOptions.map(m => (
                  <label key={m.key} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#374151', cursor: 'pointer', padding: '5px 8px', borderRadius: 6, background: editUser.modules.includes(m.key) ? '#EFF6FF' : '#F8FAFC', border: '1px solid ' + (editUser.modules.includes(m.key) ? '#BFDBFE' : '#E2E8F0'), transition: 'all 0.1s' }}>
                    <input type="checkbox" checked={editUser.modules.includes(m.key)} onChange={() => toggleModule(editUser, m.key)} style={{ accentColor: '#1D4ED8' }} />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Add User modal */}
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 560, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Add New User</h2>
              <button onClick={() => setShowAdd(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94A3B8' }}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} placeholder="Enter full name" />
              </div>
              <div>
                <label className="form-label">Username *</label>
                <input className="form-input" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} placeholder="e.g. rajan" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} placeholder="user@anaga.in" />
              </div>
              <div>
                <label className="form-label">Password *</label>
                <div style={{ position: 'relative' }}>
                  <input className="form-input" type={showPw ? 'text' : 'password'} value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} placeholder="Strong password" style={{ paddingRight: 36 }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>
                  </button>
                </div>
                <button type="button" style={{ fontSize: 11, color: '#3B82F6', background: 'none', border: 'none', cursor: 'pointer', marginTop: 4, padding: 0 }} onClick={() => setShowPwSuggestions(!showPwSuggestions)}>
                  💡 Show password suggestions
                </button>
                {showPwSuggestions && (
                  <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {pwSuggestions.map(s => (
                      <div key={s} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 12 }}
                        onClick={() => { setNewUser({ ...newUser, password: s }); setShowPwSuggestions(false); }}>
                        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: '#0369A1' }}>{s}</span>
                        <span style={{ fontSize: 10.5, color: '#0284C7' }}>Use this</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="form-label">Role</label>
                <select className="form-input form-select" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value as Role })}>
                  {roles.map(r => <option key={r} value={r}>{roleLabels[r]}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Department</label>
                <input className="form-input" value={newUser.department} onChange={e => setNewUser({ ...newUser, department: e.target.value })} placeholder="e.g. Production" />
              </div>
              <div>
                <label className="form-label">Password Expiry (days)</label>
                <input className="form-input" type="number" value={newUser.passwordExpiryDays} onChange={e => setNewUser({ ...newUser, passwordExpiryDays: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addUser}>Add User</button>
            </div>
          </div>
        </div>
      )}

      {/* View User modal */}
      {viewUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setViewUser(null)}>
          <div style={{ background: 'white', borderRadius: 14, width: '100%', maxWidth: 500, maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)', padding: 24 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: '#EFF6FF', border: '2px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: '#1D4ED8' }}>{viewUser.avatar}</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#0B1120' }}>{viewUser.name}</div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>{viewUser.role} · {viewUser.department}</div>
                </div>
              </div>
              <button onClick={() => setViewUser(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
              {[['Username', viewUser.username],['Email', viewUser.email],['Department', viewUser.department],['Plant', viewUser.plant],['Last Login', viewUser.lastLogin],['Status', viewUser.active ? 'Active' : 'Inactive']].map(([l, v]) => (
                <div key={l}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', marginBottom: 3, textTransform: 'uppercase' }}>{l}</div>
                  <div style={{ fontSize: 13, color: '#0F172A', padding: '6px 10px', background: '#F8FAFC', borderRadius: 6, border: '1px solid #E2E8F0' }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 8 }}>Module Access ({viewUser.modules.length})</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 16 }}>
              {allModuleOptions.filter(m => viewUser.modules.includes(m.key)).map(m => (
                <span key={m.key} style={{ fontSize: 11, background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, padding: '2px 8px', color: '#1D4ED8', fontWeight: 600 }}>{m.label}</span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {isAdmin && <button className="btn btn-primary btn-sm" onClick={() => { setEditUser(viewUser); setViewUser(null); }}>Edit User</button>}
              <button className="btn btn-secondary btn-sm" onClick={() => { setModuleUser(viewUser); setViewUser(null); }}>Manage Modules</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setViewUser(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Modules modal */}
      {moduleUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setModuleUser(null)}>
          <div style={{ background: 'white', borderRadius: 14, width: '100%', maxWidth: 520, maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 56px rgba(0,0,0,0.22)' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '18px 24px', borderBottom: '1px solid #F1F5F9', background: 'linear-gradient(135deg,#F8FAFC,#EFF6FF)', borderRadius: '14px 14px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#0B1120' }}>Module Access — {moduleUser.name}</div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{moduleUser.modules.length} of {allModuleOptions.length} modules enabled</div>
              </div>
              <button onClick={() => setModuleUser(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div style={{ padding: '16px 24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {allModuleOptions.map(m => {
                  const hasAccess = moduleUser.modules.includes(m.key);
                  const hasOverride = (store.userModuleOverrides?.[moduleUser.id] || []).includes(m.key);
                  return (
                    <div key={m.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 8, background: hasAccess || hasOverride ? '#F0FDF4' : '#F8FAFC', border: `1px solid ${hasAccess || hasOverride ? '#6EE7B7' : '#E2E8F0'}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: hasAccess || hasOverride ? '#22C55E' : '#CBD5E1' }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{m.label}</span>
                        {hasOverride && !hasAccess && <span style={{ fontSize: 10, background: '#EFF6FF', color: '#1D4ED8', padding: '1px 6px', borderRadius: 100, fontWeight: 700 }}>Approved Override</span>}
                      </div>
                      {isAdmin && moduleUser.id !== currentUser.id && (
                        <div style={{ display: 'flex', gap: 5 }}>
                          {(hasAccess || hasOverride) ? (
                            <button
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: 10, padding: '2px 8px', borderColor: '#FCA5A5', color: '#DC2626' }}
                              onClick={() => {
                                const updated = userList.map(u => u.id === moduleUser.id ? { ...u, modules: u.modules.filter(mk => mk !== m.key) } : u);
                                onUpdateUsers(updated);
                                if (store.userModuleOverrides?.[moduleUser.id]) {
                                  store.userModuleOverrides[moduleUser.id] = store.userModuleOverrides[moduleUser.id].filter(mk => mk !== m.key);
                                }
                                const updUser = updated.find(u => u.id === moduleUser.id);
                                if (updUser) setModuleUser({ ...updUser });
                                showNotif(`Removed ${m.label} from ${moduleUser.name}`);
                              }}
                            >
                              Remove
                            </button>
                          ) : (
                            <button
                              className="btn btn-primary btn-sm"
                              style={{ fontSize: 10, padding: '2px 8px' }}
                              onClick={() => {
                                const updated = userList.map(u => u.id === moduleUser.id ? { ...u, modules: [...u.modules, m.key] } : u);
                                onUpdateUsers(updated);
                                const updUser = updated.find(u => u.id === moduleUser.id);
                                if (updUser) setModuleUser({ ...updUser });
                                showNotif(`Granted ${m.label} to ${moduleUser.name}`);
                              }}
                            >
                              Grant
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary" onClick={() => setModuleUser(null)}>Done</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Change Password modal */}
      {showChangePw && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: 28, width: 440, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Change Password — {showChangePw.name}</h2>
              <button onClick={() => setShowChangePw(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94A3B8' }}>×</button>
            </div>

            {/* Password policy */}
            <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 12, color: '#0369A1' }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Password Policy</div>
              {['Minimum 8 characters', 'At least one uppercase letter', 'At least one number', 'At least one special character (@#$!)', 'Cannot reuse previous 2 passwords'].map(rule => (
                <div key={rule} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  {rule}
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 14 }}>
              <label className="form-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showPw ? 'text' : 'password'} value={newPw}
                  onChange={e => { setNewPw(e.target.value); setPwError(''); }}
                  placeholder="Enter new password" style={{ paddingRight: 36, borderColor: pwError ? '#EF4444' : '' }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>
                </button>
              </div>
              {pwError && <div style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{pwError}</div>}
            </div>

            {/* Suggestions */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B', marginBottom: 6 }}>💡 Password Suggestions</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {pwSuggestions.map(s => (
                  <div key={s} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12 }}
                    onClick={() => { setNewPw(s); setPwError(''); }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: '#1D4ED8' }}>{s}</span>
                    <span style={{ fontSize: 10.5, color: '#64748B' }}>Click to use</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowChangePw(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={changePassword}>Change Password</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
