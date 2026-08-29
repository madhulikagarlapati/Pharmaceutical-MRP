interface Props { onClick: () => void; label?: string }

export default function RefreshButton({ onClick, label = 'Refresh Data' }: Props) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '7px 14px', borderRadius: 8, border: '1.5px solid #DDE3ED',
        background: 'white', color: '#374151', fontSize: 12.5, fontWeight: 700,
        cursor: 'pointer', transition: 'all 0.15s', lineHeight: 1,
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#1D4ED8'; (e.currentTarget as HTMLButtonElement).style.color = '#1D4ED8'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#DDE3ED'; (e.currentTarget as HTMLButtonElement).style.color = '#374151'; }}
      title="Reload data from the store (picks up Excel imports)"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <polyline points="23,4 23,10 17,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      {label}
    </button>
  );
}
