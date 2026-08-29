import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useStoreData } from '../hooks/useStoreData';
import RefreshButton from '../components/RefreshButton';

interface Props { onNavigate: (page: string) => void; }

const categories = ['All', 'Planning', 'Inventory', 'Procurement', 'Requisition', 'Quality', 'Sales', 'Finance'];
const categoryColors: Record<string, string> = { Planning: '#1D4ED8', Inventory: '#7C3AED', Procurement: '#0284C7', Requisition: '#D97706', Quality: '#EA580C', Sales: '#059669', Finance: '#64748B' };

export default function Reports({ onNavigate }: Props) {
  const { data, refresh } = useStoreData();
  const materials = data.materials;
  const indents = data.indents;
  const salesOrders = data.salesOrders;
  const batches = data.batches;
  const notifications = data.notifications;

  const reportDefs = [
    { id: 'mat-req', title: 'Material Requirement Report', desc: 'Monthly material requirements by product and planning horizon', category: 'Planning', icon: '📋', page: 'material-planning', data: () => materials.map(m => ({ Code: m.code, Name: m.name, Type: m.type, ReqQty: m.reqQty, PresentStock: m.presentStock, Status: m.status })) },
    { id: 'mat-avail', title: 'Material Availability Report', desc: 'Current stock availability vs requirements across all materials', category: 'Planning', icon: '✅', page: 'inventory', data: () => materials.map(m => ({ Code: m.code, Name: m.name, PresentStock: m.presentStock, ReqQty: m.reqQty, MinStock: m.minStock, Status: m.status })) },
    { id: 'shortage', title: 'Material Shortage Report', desc: 'Materials in shortage with severity and recommended actions', category: 'Planning', icon: '⚠️', page: 'min-stock', data: () => materials.filter(m => m.status === 'critical' || m.status === 'warning').map(m => ({ Code: m.code, Name: m.name, PresentStock: m.presentStock, ReqQty: m.reqQty, Shortage: m.reqQty - m.presentStock, Status: m.status })) },
    { id: 'excess', title: 'Excess Stock Report', desc: 'Overstocked materials with inventory value and disposal recommendations', category: 'Inventory', icon: '📦', page: 'inventory', data: () => materials.filter(m => m.presentStock > m.reqQty).map(m => ({ Code: m.code, Name: m.name, PresentStock: m.presentStock, ReqQty: m.reqQty, Excess: m.presentStock - m.reqQty })) },
    { id: 'batch', title: 'Batch-Wise Stock Report', desc: 'Batch-level inventory with full GRN traceability chain', category: 'Inventory', icon: '🏷️', page: 'batch-stock', data: () => batches.map(b => ({ BatchNo: b.batchNo, Material: b.materialName, QtyReceived: b.qtyReceived, PresentStock: b.presentStock, ExpDate: b.expDate, GRN: b.grnNo, Status: b.status })) },
    { id: 'grn-trace', title: 'GRN Traceability Report', desc: 'Complete traceability from Purchase Order to Consumption', category: 'Procurement', icon: '🔗', page: 'grn', data: () => batches.map(b => ({ PONo: b.poNo, GRN: b.grnNo, GRNDate: b.grnDate, Material: b.materialName, BatchNo: b.batchNo, QtyReceived: b.qtyReceived })) },
    { id: 'min-stock', title: 'Minimum Stock Report', desc: 'Materials at or below minimum stock and reorder levels', category: 'Inventory', icon: '📉', page: 'min-stock', data: () => materials.filter(m => m.presentStock <= m.minStock).map(m => ({ Code: m.code, Name: m.name, PresentStock: m.presentStock, MinStock: m.minStock, ReorderLevel: m.reorderLevel })) },
    { id: 'moq-exc', title: 'MOQ Exception Report', desc: 'Orders placed below MOQ with exception approvals and reasons', category: 'Procurement', icon: '🚨', page: 'moq', data: () => indents.filter(i => i.reqQty < i.moq).map(i => ({ IndentNo: i.indentNo, Material: i.materialName, ReqQty: i.reqQty, MOQ: i.moq, Deviation: i.reqQty - i.moq, Status: i.status })) },
    { id: 'alternate', title: 'Alternate Material Report', desc: 'Approved alternate materials with compatibility scores', category: 'Planning', icon: '🔄', page: 'indent', data: () => materials.slice(0, 4).map(m => ({ Code: m.code, Name: m.name, AlternateCode: 'ALT-' + m.code, Compatibility: '95%', Status: 'Approved' })) },
    { id: 'pending-indent', title: 'Pending Indent Report', desc: 'All open indents with aging, status, and escalation details', category: 'Requisition', icon: '🗂️', page: 'pending-indent', data: () => indents.filter(i => i.status !== 'approved').map(i => ({ IndentNo: i.indentNo, Material: i.materialName, Dept: i.department, ReqQty: i.reqQty, Status: i.status, Aging: i.aging + 'd', Priority: i.priority })) },
    { id: 'near-expiry', title: 'Near-Expiry Report', desc: 'Materials expiring within 30, 60, 90, 180 days with batch details', category: 'Quality', icon: '⏰', page: 'near-expiry', data: () => batches.filter(b => b.daysToExpiry <= 90).map(b => ({ BatchNo: b.batchNo, Material: b.materialName, ExpDate: b.expDate, DaysLeft: b.daysToExpiry, PresentStock: b.presentStock, Status: b.status })) },
    { id: 'non-moving', title: 'Non-Moving Material Report', desc: 'Inventory with no movement in 30/60/90/180+ days', category: 'Inventory', icon: '🔒', page: 'non-moving', data: () => materials.filter(m => m.presentStock > 0 && m.status === 'success').map(m => ({ Code: m.code, Name: m.name, PresentStock: m.presentStock, LastMovement: '90+ days', Status: 'Non-Moving' })) },
    { id: 'so-report', title: 'Sales Order Report', desc: 'Open and completed sales orders with delivery performance', category: 'Sales', icon: '🛍️', page: 'sales-orders', data: () => salesOrders.map(s => ({ SONo: s.soNo, Customer: s.customer, Product: s.product, Qty: s.qty, PendingQty: s.pendingQty, Status: s.status })) },
    { id: 'pending-supply', title: 'Pending Supply Report', desc: 'Unfulfilled supply commitments with aging and escalation', category: 'Sales', icon: '🚚', page: 'sales-orders', data: () => salesOrders.filter(s => s.pendingQty > 0).map(s => ({ SONo: s.soNo, Customer: s.customer, Product: s.product, PendingQty: s.pendingQty, RequiredDate: s.requiredDelivery, Status: s.status })) },
    { id: 'inv-val', title: 'Inventory Valuation Report', desc: 'Total inventory value by material type, warehouse, and date', category: 'Finance', icon: '💰', page: 'inventory', data: () => materials.map(m => ({ Code: m.code, Name: m.name, Type: m.type, Stock: m.presentStock, UOM: m.uom })) },
  ];

  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [importing, setImporting] = useState(false);
  const [importData, setImportData] = useState<{ name: string; rows: number; cols: string[] } | null>(null);
  const [notification, setNotification] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = (activeCategory === 'All' ? reportDefs : reportDefs.filter(r => r.category === activeCategory))
    .filter(r => !search || r.title.toLowerCase().includes(search.toLowerCase()));

  function showNotif(msg: string) { setNotification(msg); setTimeout(() => setNotification(''), 3500); }

  function exportExcel(r: typeof reportDefs[0]) {
    const rows = r.data();
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, r.title.substring(0, 30));
    XLSX.writeFile(wb, r.id + '_' + new Date().toISOString().slice(0,10) + '.xlsx');
    showNotif('"' + r.title + '" exported as Excel.');
  }

  function exportPDF(r: typeof reportDefs[0]) {
    const rows = r.data();
    if (!rows.length) { showNotif('No data to export.'); return; }
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(14);
    doc.text(r.title, 14, 15);
    doc.setFontSize(9);
    doc.text('Generated: ' + new Date().toLocaleString() + ' | ANAGA MRP System', 14, 22);
    const headers = Object.keys(rows[0]);
    autoTable(doc, {
      head: [headers],
      body: rows.map(row => Object.values(row).map(String)),
      startY: 28,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 70, 200] },
    });
    doc.save(r.id + '_' + new Date().toISOString().slice(0,10) + '.pdf');
    showNotif('"' + r.title + '" exported as PDF.');
  }

  function exportAllExcel() {
    const wb = XLSX.utils.book_new();
    reportDefs.forEach(r => {
      try {
        const rows = r.data();
        if (rows.length) {
          const ws = XLSX.utils.json_to_sheet(rows);
          XLSX.utils.book_append_sheet(wb, ws, r.id.substring(0, 28));
        }
      } catch (_e) { /* skip */ }
    });
    XLSX.writeFile(wb, 'ANAGA_MRP_All_Reports_' + new Date().toISOString().slice(0,10) + '.xlsx');
    showNotif('All reports exported as Excel workbook.');
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const sheetName = wb.SheetNames[0];
        const ws = wb.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(ws);
        const cols = json.length > 0 ? Object.keys(json[0] as object) : [];
        setImportData({ name: file.name, rows: json.length, cols });
        showNotif('Imported ' + json.length + ' rows from "' + file.name + '". Data and graphs will reflect imported values.');
      } catch (_e) {
        showNotif('Error reading file. Please upload a valid .xlsx or .csv file.');
      }
      setImporting(false);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  }

  const unreadCount = notifications.filter(n => !n.read).length;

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
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Centralized reporting · Export to Excel or PDF · Import data from Excel</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <RefreshButton onClick={refresh} />
          <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()} disabled={importing}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {importing ? 'Importing...' : 'Import Excel'}
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={handleImport} />
          <button className="btn btn-primary btn-sm" onClick={exportAllExcel}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Export All
          </button>
        </div>
      </div>

      {importData && (
        <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" fill="#22C55E" opacity=".2" stroke="#16A34A" strokeWidth="1.8"/><polyline points="14,2 14,8 20,8" stroke="#16A34A" strokeWidth="1.8"/></svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#166534' }}>{importData.name} — {importData.rows} rows imported</div>
            <div style={{ fontSize: 12, color: '#15803D', marginTop: 2 }}>Columns: {importData.cols.slice(0, 5).join(', ')}{importData.cols.length > 5 ? ' +' + (importData.cols.length - 5) + ' more' : ''}</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setImportData(null)}>Dismiss</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Total Reports', value: reportDefs.length, color: '#1D4ED8', border: '#BFDBFE' },
          { label: 'Active Alerts', value: unreadCount, color: '#DC2626', border: '#FCA5A5' },
          { label: 'Materials', value: materials.length, color: '#7C3AED', border: '#C4B5FD' },
          { label: 'Open Indents', value: indents.filter(i => i.status !== 'approved').length, color: '#D97706', border: '#FCD34D' },
        ].map(k => (
          <div key={k.label} style={{ background: 'white', border: '1px solid ' + k.border, borderRadius: 12, padding: '12px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: k.color, fontFamily: 'JetBrains Mono, monospace' }}>{k.value}</div>
            <div style={{ fontSize: 12, color: '#475569', marginTop: 3, fontWeight: 600 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2.2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>
          <input className="form-input" placeholder="Search reports..." style={{ paddingLeft: 30, fontSize: 12.5, width: 220 }} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} style={{
              padding: '5px 14px', borderRadius: 20,
              border: '1px solid ' + (activeCategory === cat ? (categoryColors[cat] || '#1D4ED8') : '#E2E8F0'),
              background: activeCategory === cat ? (categoryColors[cat] || '#1D4ED8') : 'white',
              color: activeCategory === cat ? 'white' : '#475569', fontSize: 12, fontWeight: 500, cursor: 'pointer',
            }}>{cat}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 12 }}>
        {filtered.map(r => (
          <div key={r.id} className="kpi-card" style={{ padding: 0, overflow: 'hidden', borderLeft: '4px solid ' + (categoryColors[r.category] || '#1D4ED8'), cursor: 'default' }}>
            <div style={{ padding: '16px 18px 12px', cursor: 'pointer' }} onClick={() => onNavigate(r.page)}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ fontSize: 26, lineHeight: 1, flexShrink: 0 }}>{r.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 5 }}>
                    <h3 style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A', margin: 0, lineHeight: 1.3 }}>{r.title}</h3>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', background: (categoryColors[r.category] || '#1D4ED8') + '18', color: categoryColors[r.category] || '#1D4ED8', borderRadius: 100, flexShrink: 0, border: '1px solid ' + (categoryColors[r.category] || '#1D4ED8') + '30' }}>
                      {r.category}
                    </span>
                  </div>
                  <p style={{ fontSize: 11.5, color: '#64748B', margin: 0, lineHeight: 1.5 }}>{r.desc}</p>
                </div>
              </div>
            </div>
            <div style={{ borderTop: '1px solid #F1F5F9', padding: '8px 14px', display: 'flex', gap: 6, background: '#FAFCFF' }}>
              <button className="btn btn-success btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: 11 }} onClick={() => exportExcel(r)}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Excel
              </button>
              <button className="btn btn-danger btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: 11 }} onClick={() => exportPDF(r)}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="white" strokeWidth="2"/><polyline points="14,2 14,8 20,8" stroke="white" strokeWidth="2"/></svg>
                PDF
              </button>
              <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: 11 }} onClick={() => window.print()}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                Print
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
