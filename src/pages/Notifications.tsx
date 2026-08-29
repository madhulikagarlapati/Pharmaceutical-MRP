import { useState } from 'react';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';

interface Props { onNavigate: (page: string) => void; }

const typeConfig = {
  critical: { label: 'Critical', badge: 'badge-critical', dot: 'dot-critical', bg: '#FEF2F2', border: '#FECACA' },
  warning: { label: 'Warning', badge: 'badge-warning', dot: 'dot-warning', bg: '#FFF7ED', border: '#FED7AA' },
  monitoring: { label: 'Monitoring', badge: 'badge-monitoring', dot: 'dot-monitoring', bg: '#FEFCE8', border: '#FEF08A' },
  info: { label: 'Information', badge: 'badge-info', dot: 'dot-info', bg: '#EFF6FF', border: '#BFDBFE' },
};

export default function Notifications({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const notifications = data.notifications;
  const [notifs, setNotifs] = useState(notifications);
  const [filterType, setFilterType] = useState('All');
  const [filterRead, setFilterRead] = useState('All');

  const filtered = notifs.filter(n =>
    (filterType === 'All' || n.type === filterType) &&
    (filterRead === 'All' || (filterRead === 'Unread' ? !n.read : n.read))
  );

  function markRead(id: number) {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }

  function markAllRead() {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  }

  const unread = notifs.filter(n => !n.read).length;

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="page-title">Notifications & Alerts</h1>
          <p className="page-subtitle">{unread} unread alerts across {notifs.length} total notifications</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}>Mark All Read</button>
        </div>
      </div>

      {/* Type summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
        {(['critical', 'warning', 'monitoring', 'info'] as const).map(type => {
          const count = notifs.filter(n => n.type === type && !n.read).length;
          const cfg = typeConfig[type];
          return (
            <div key={type} className="kpi-card" style={{ padding: 14, background: cfg.bg, borderColor: cfg.border }} onClick={() => setFilterType(type === filterType as string ? 'All' : type)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: '#0F172A' }}>{notifs.filter(n => n.type === type).length}</div>
                  <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>{cfg.label} Alerts</div>
                </div>
                {count > 0 && (
                  <span style={{ background: type === 'critical' ? '#EF4444' : type === 'warning' ? '#F97316' : type === 'monitoring' ? '#EAB308' : '#3B82F6', color: 'white', fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 100 }}>
                    {count} new
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {['All', 'critical', 'warning', 'monitoring', 'info'].map(t => (
          <button key={t} onClick={() => setFilterType(t)} style={{ padding: '4px 12px', borderRadius: 20, border: '1px solid #E2E8F0', background: filterType === t ? '#0F172A' : 'white', color: filterType === t ? 'white' : '#475569', fontSize: 12, cursor: 'pointer' }}>
            {t === 'All' ? 'All' : typeConfig[t as keyof typeof typeConfig]?.label}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {['All', 'Unread', 'Read'].map(r => (
            <button key={r} onClick={() => setFilterRead(r)} style={{ padding: '4px 12px', borderRadius: 20, border: '1px solid #E2E8F0', background: filterRead === r ? '#1D4ED8' : 'white', color: filterRead === r ? 'white' : '#475569', fontSize: 12, cursor: 'pointer' }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Notification list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map((n, i) => {
          const cfg = typeConfig[n.type as keyof typeof typeConfig] || typeConfig.info;
          return (
            <div key={`n-${i}`} style={{ background: n.read ? 'white' : cfg.bg, border: `1px solid ${n.read ? '#E2E8F0' : cfg.border}`, borderRadius: 10, padding: '14px 18px', transition: 'all 0.15s' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <span className={`dot ${cfg.dot}`} style={{ marginTop: 5, flexShrink: 0, width: 10, height: 10 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: n.read ? 600 : 700, color: '#0F172A' }}>{n.title}</span>
                      {!n.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#1D4ED8', flexShrink: 0 }} />}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: 11, color: '#94A3B8' }}>{n.time}</span>
                      <span className={`badge ${cfg.badge}`}>{cfg.label}</span>
                      <span className="badge badge-neutral">{n.category}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 12.5, color: '#475569', margin: '0 0 10px', lineHeight: 1.5 }}>{n.message}</p>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {!n.read && (
                      <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }} onClick={() => markRead(n.id)}>
                        Mark Read
                      </button>
                    )}
                    <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }}>Acknowledge</button>
                    <button className="btn btn-secondary btn-sm" style={{ fontSize: 11 }}>Assign</button>
                    {(n.type === 'critical' || n.type === 'warning') && (
                      <button className="btn btn-primary btn-sm" style={{ fontSize: 11 }}>Resolve</button>
                    )}
                    <button className="btn btn-secondary btn-sm" style={{ fontSize: 11, marginLeft: 'auto', color: '#1D4ED8', borderColor: '#93C5FD' }}>
                      View Related →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
