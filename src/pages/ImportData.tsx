import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { setCollection, recomputeCharts, clearStore, store } from '../data/store';
import type {
  Material, Product, Batch, Indent, SalesOrder,
  Notification, AuditEntry, NonMovingMaterial, DataStore,
} from '../data/store';

interface Props { onDataImported: () => void; }

// ─── Sheet → table mapping config ─────────────────────────────────────────
type TableKey = keyof DataStore;

interface TableConfig {
  label: string;
  key: TableKey;
  description: string;
  columns: { field: string; label: string; required: boolean; type: 'string' | 'number' | 'boolean' }[];
}

const TABLES: TableConfig[] = [
  {
    key: 'materials', label: 'Materials', description: 'Raw materials, excipients, packaging items',
    columns: [
      { field: 'code', label: 'Material Code', required: true, type: 'string' },
      { field: 'name', label: 'Material Name', required: true, type: 'string' },
      { field: 'type', label: 'Type (API/Excipient/…)', required: false, type: 'string' },
      { field: 'category', label: 'Category', required: false, type: 'string' },
      { field: 'uom', label: 'UOM (Kg/Nos/…)', required: false, type: 'string' },
      { field: 'supplier', label: 'Supplier', required: false, type: 'string' },
      { field: 'manufacturer', label: 'Manufacturer', required: false, type: 'string' },
      { field: 'presentStock', label: 'Present Stock', required: false, type: 'number' },
      { field: 'reqQty', label: 'Required Qty', required: false, type: 'number' },
      { field: 'moq', label: 'MOQ', required: false, type: 'number' },
      { field: 'minStock', label: 'Min Stock', required: false, type: 'number' },
      { field: 'reorderLevel', label: 'Reorder Level', required: false, type: 'number' },
      { field: 'safetyStock', label: 'Safety Stock', required: false, type: 'number' },
      { field: 'leadTime', label: 'Lead Time (days)', required: false, type: 'number' },
      { field: 'shelfLife', label: 'Shelf Life (months)', required: false, type: 'number' },
      { field: 'storageCondition', label: 'Storage Condition', required: false, type: 'string' },
      { field: 'status', label: 'Status', required: false, type: 'string' },
    ],
  },
  {
    key: 'products', label: 'Products', description: 'Finished product master',
    columns: [
      { field: 'code', label: 'Product Code', required: true, type: 'string' },
      { field: 'name', label: 'Product Name', required: true, type: 'string' },
      { field: 'type', label: 'Type', required: false, type: 'string' },
      { field: 'form', label: 'Form (Tablet/Capsule/…)', required: false, type: 'string' },
      { field: 'packType', label: 'Pack Type', required: false, type: 'string' },
      { field: 'packSize', label: 'Pack Size', required: false, type: 'number' },
      { field: 'batchSizeKg', label: 'Batch Size (Kg)', required: false, type: 'number' },
      { field: 'batchSizeUnits', label: 'Batch Size (Units)', required: false, type: 'number' },
      { field: 'packStyle', label: 'Pack Style', required: false, type: 'string' },
    ],
  },
  {
    key: 'batches', label: 'Batches / GRN', description: 'Batch-wise stock and GRN records',
    columns: [
      { field: 'batchNo', label: 'Batch No', required: true, type: 'string' },
      { field: 'materialCode', label: 'Material Code', required: false, type: 'string' },
      { field: 'materialName', label: 'Material Name', required: false, type: 'string' },
      { field: 'arNo', label: 'AR No', required: false, type: 'string' },
      { field: 'grnNo', label: 'GRN No', required: false, type: 'string' },
      { field: 'poNo', label: 'PO No', required: false, type: 'string' },
      { field: 'qtyReceived', label: 'Qty Received', required: false, type: 'number' },
      { field: 'presentStock', label: 'Present Stock', required: false, type: 'number' },
      { field: 'uom', label: 'UOM', required: false, type: 'string' },
      { field: 'mfgDate', label: 'Mfg Date', required: false, type: 'string' },
      { field: 'expDate', label: 'Exp Date', required: false, type: 'string' },
      { field: 'receiptDate', label: 'Receipt Date', required: false, type: 'string' },
      { field: 'grnDate', label: 'GRN Date', required: false, type: 'string' },
      { field: 'warehouse', label: 'Warehouse', required: false, type: 'string' },
      { field: 'location', label: 'Location', required: false, type: 'string' },
      { field: 'supplier', label: 'Supplier', required: false, type: 'string' },
      { field: 'status', label: 'Status', required: false, type: 'string' },
      { field: 'daysToExpiry', label: 'Days to Expiry', required: false, type: 'number' },
    ],
  },
  {
    key: 'indents', label: 'Indents / Requisitions', description: 'Material indent / requisition records',
    columns: [
      { field: 'indentNo', label: 'Indent No', required: true, type: 'string' },
      { field: 'requestDate', label: 'Request Date', required: false, type: 'string' },
      { field: 'requiredDate', label: 'Required Date', required: false, type: 'string' },
      { field: 'department', label: 'Department', required: false, type: 'string' },
      { field: 'product', label: 'Product', required: false, type: 'string' },
      { field: 'materialCode', label: 'Material Code', required: false, type: 'string' },
      { field: 'materialName', label: 'Material Name', required: false, type: 'string' },
      { field: 'materialType', label: 'Material Type', required: false, type: 'string' },
      { field: 'reqQty', label: 'Required Qty', required: false, type: 'number' },
      { field: 'availableStock', label: 'Available Stock', required: false, type: 'number' },
      { field: 'moq', label: 'MOQ', required: false, type: 'number' },
      { field: 'supplier', label: 'Supplier', required: false, type: 'string' },
      { field: 'priority', label: 'Priority', required: false, type: 'string' },
      { field: 'status', label: 'Status', required: false, type: 'string' },
      { field: 'aging', label: 'Aging (days)', required: false, type: 'number' },
      { field: 'responsiblePerson', label: 'Responsible Person', required: false, type: 'string' },
      { field: 'remarks', label: 'Remarks', required: false, type: 'string' },
    ],
  },
  {
    key: 'salesOrders', label: 'Sales Orders', description: 'Customer sales orders',
    columns: [
      { field: 'soNo', label: 'SO No', required: true, type: 'string' },
      { field: 'customer', label: 'Customer', required: false, type: 'string' },
      { field: 'orderDate', label: 'Order Date', required: false, type: 'string' },
      { field: 'product', label: 'Product', required: false, type: 'string' },
      { field: 'qty', label: 'Qty', required: false, type: 'number' },
      { field: 'uom', label: 'UOM', required: false, type: 'string' },
      { field: 'requiredDelivery', label: 'Required Delivery', required: false, type: 'string' },
      { field: 'suppliedQty', label: 'Supplied Qty', required: false, type: 'number' },
      { field: 'pendingQty', label: 'Pending Qty', required: false, type: 'number' },
      { field: 'status', label: 'Status', required: false, type: 'string' },
      { field: 'value', label: 'Value (₹)', required: false, type: 'number' },
    ],
  },
  {
    key: 'notifications', label: 'Notifications / Alerts', description: 'System alerts and notifications',
    columns: [
      { field: 'title', label: 'Title', required: true, type: 'string' },
      { field: 'message', label: 'Message', required: false, type: 'string' },
      { field: 'type', label: 'Type (critical/warning/…)', required: false, type: 'string' },
      { field: 'category', label: 'Category', required: false, type: 'string' },
      { field: 'time', label: 'Time', required: false, type: 'string' },
    ],
  },
  {
    key: 'auditTrail', label: 'Audit Trail', description: '21 CFR Part 11 transaction log',
    columns: [
      { field: 'dateTime', label: 'Date/Time', required: true, type: 'string' },
      { field: 'user', label: 'User', required: false, type: 'string' },
      { field: 'role', label: 'Role', required: false, type: 'string' },
      { field: 'action', label: 'Action', required: false, type: 'string' },
      { field: 'module', label: 'Module', required: false, type: 'string' },
      { field: 'reference', label: 'Reference', required: false, type: 'string' },
      { field: 'oldValue', label: 'Old Value', required: false, type: 'string' },
      { field: 'newValue', label: 'New Value', required: false, type: 'string' },
      { field: 'reason', label: 'Reason', required: false, type: 'string' },
    ],
  },
];

// ─── Column auto-matching ──────────────────────────────────────────────────
function autoMatch(sheetCols: string[], tableFields: TableConfig['columns']): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const tf of tableFields) {
    const variants = [
      tf.field.toLowerCase(),
      tf.label.toLowerCase(),
      tf.field.replace(/([A-Z])/g, ' $1').trim().toLowerCase(),
      tf.field.replace(/([A-Z])/g, '_$1').trim().toLowerCase(),
    ];
    const match = sheetCols.find(sc => variants.some(v => sc.toLowerCase().replace(/[\s_]/g, '') === v.replace(/[\s_]/g, '')));
    if (match) mapping[tf.field] = match;
  }
  return mapping;
}

// ─── Row casting ───────────────────────────────────────────────────────────
function castRow(raw: Record<string, unknown>, mapping: Record<string, string>, config: TableConfig): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const col of config.columns) {
    const src = mapping[col.field];
    const val = src ? raw[src] : undefined;
    if (col.type === 'number') {
      out[col.field] = val == null || val === '' ? 0 : Number(val);
    } else if (col.type === 'boolean') {
      out[col.field] = val === true || val === 'true' || val === 1 || val === 'Yes';
    } else {
      out[col.field] = val == null ? '' : String(val);
    }
  }
  // Fill missing required defaults
  if (config.key === 'notifications' && !out.id) out.id = Math.random();
  if (config.key === 'auditTrail' && !out.id) out.id = Math.random();
  if (config.key === 'notifications' && !out.read) out.read = false;
  if (config.key === 'notifications' && !out.relatedTo) out.relatedTo = '';
  if (config.key === 'auditTrail' && !out.approval) out.approval = '-';
  if (config.key === 'auditTrail' && !out.ip) out.ip = '-';
  if (config.key === 'auditTrail' && !out.system) out.system = '-';
  if (config.key === 'batches' && !out.manufacturer) out.manufacturer = out.supplier || '';
  if (config.key === 'indents' && !out.productionBatch) out.productionBatch = '';
  if (config.key === 'indents' && !out.bufferQty) out.bufferQty = 0;
  if (config.key === 'indents' && !out.proposedOrderQty) out.proposedOrderQty = 0;
  if (config.key === 'indents' && out.expectedDelivery === '') out.expectedDelivery = null;
  if (config.key === 'salesOrders' && !out.productCode) out.productCode = '';
  if (config.key === 'salesOrders' && !out.plannedProduction) out.plannedProduction = '';
  if (config.key === 'salesOrders' && !out.plannedDispatch) out.plannedDispatch = '';
  if (config.key === 'materials' && !out.status) {
    const stock = Number(out.presentStock) || 0;
    const min = Number(out.minStock) || 0;
    const req = Number(out.reqQty) || 0;
    if (stock === 0 || stock < min * 0.5) out.status = 'critical';
    else if (stock < min) out.status = 'warning';
    else if (stock < req) out.status = 'monitoring';
    else out.status = 'success';
  }
  return out;
}

// ─── Types ─────────────────────────────────────────────────────────────────
interface ParsedSheet { name: string; rows: Record<string, unknown>[]; cols: string[] }
interface SheetMapping { sheetIndex: number | null; columnMap: Record<string, string> }

export default function ImportData({ onDataImported }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [sheets, setSheets] = useState<ParsedSheet[]>([]);
  const [mappings, setMappings] = useState<Record<TableKey, SheetMapping>>(() =>
    Object.fromEntries(TABLES.map(t => [t.key, { sheetIndex: null, columnMap: {} }])) as Record<TableKey, SheetMapping>
  );
  const [importing, setImporting] = useState(false);
  const [step, setStep] = useState<'upload' | 'map' | 'preview'>('upload');
  const [activeTable, setActiveTable] = useState<TableKey>('materials');
  const [notification, setNotification] = useState('');
  const [importedTables, setImportedTables] = useState<Record<string, number>>({});
  const [fileName, setFileName] = useState('');

  function showNotif(msg: string) { setNotification(msg); setTimeout(() => setNotification(''), 4000); }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const parsed: ParsedSheet[] = wb.SheetNames.map(n => {
          const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[n]);
          const cols = rows.length > 0 ? Object.keys(rows[0]) : [];
          return { name: n, rows, cols };
        });
        setSheets(parsed);

        // Auto-assign sheets to tables by name similarity
        const newMappings = { ...mappings };
        for (const table of TABLES) {
          const idx = parsed.findIndex(s =>
            s.name.toLowerCase().replace(/[\s_-]/g, '').includes(table.label.toLowerCase().replace(/[\s_-]/g, '')) ||
            table.label.toLowerCase().replace(/[\s_-]/g, '').includes(s.name.toLowerCase().replace(/[\s_-]/g, ''))
          );
          if (idx >= 0) {
            newMappings[table.key] = {
              sheetIndex: idx,
              columnMap: autoMatch(parsed[idx].cols, table.columns),
            };
          }
        }
        // If only one sheet, assign to materials by default
        if (parsed.length === 1) {
          for (const table of TABLES) {
            if (newMappings[table.key].sheetIndex === null) {
              newMappings['materials'] = { sheetIndex: 0, columnMap: autoMatch(parsed[0].cols, TABLES[0].columns) };
              break;
            }
          }
        }
        setMappings(newMappings);
        setStep('map');
        showNotif(`"${file.name}" loaded — ${parsed.length} sheet${parsed.length > 1 ? 's' : ''} detected.`);
      } catch {
        showNotif('Error reading file. Please upload a valid .xlsx or .csv file.');
      }
      setImporting(false);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  }

  function setSheetForTable(tableKey: TableKey, sheetIndex: number | null) {
    const sheet = sheetIndex !== null ? sheets[sheetIndex] : null;
    setMappings(prev => ({
      ...prev,
      [tableKey]: {
        sheetIndex,
        columnMap: sheet ? autoMatch(sheet.cols, TABLES.find(t => t.key === tableKey)!.columns) : {},
      },
    }));
  }

  function setColMap(tableKey: TableKey, field: string, sheetCol: string) {
    setMappings(prev => ({
      ...prev,
      [tableKey]: { ...prev[tableKey], columnMap: { ...prev[tableKey].columnMap, [field]: sheetCol } },
    }));
  }

  function importTable(tableKey: TableKey) {
    const m = mappings[tableKey];
    if (m.sheetIndex === null) { showNotif('Select a sheet first.'); return; }
    const sheet = sheets[m.sheetIndex];
    const config = TABLES.find(t => t.key === tableKey)!;
    const rows = sheet.rows.map(r => castRow(r, m.columnMap, config));
    setCollection(tableKey, rows as never);
    recomputeCharts();
    setImportedTables(prev => ({ ...prev, [tableKey]: rows.length }));
    showNotif(`✓ ${rows.length} rows imported into ${config.label}.`);
  }

  function importAll() {
    let total = 0;
    const counts: Record<string, number> = {};
    for (const table of TABLES) {
      const m = mappings[table.key];
      if (m.sheetIndex === null) continue;
      const sheet = sheets[m.sheetIndex];
      const rows = sheet.rows.map(r => castRow(r, m.columnMap, table));
      setCollection(table.key, rows as never);
      counts[table.key] = rows.length;
      total += rows.length;
    }
    recomputeCharts();
    setImportedTables(counts);
    showNotif(`✓ ${total} rows imported across ${Object.keys(counts).length} tables.`);
    onDataImported();
  }

  function clearAll() {
    clearStore();
    setSheets([]);
    setMappings(Object.fromEntries(TABLES.map(t => [t.key, { sheetIndex: null, columnMap: {} }])) as Record<TableKey, SheetMapping>);
    setImportedTables({});
    setStep('upload');
    setFileName('');
    onDataImported();
    showNotif('All data cleared.');
  }

  const activeTableConfig = TABLES.find(t => t.key === activeTable)!;
  const activeMapping = mappings[activeTable];
  const activeSheet = activeMapping.sheetIndex !== null ? sheets[activeMapping.sheetIndex] : null;
  const previewRows = activeSheet
    ? activeSheet.rows.slice(0, 5).map(r => castRow(r, activeMapping.columnMap, activeTableConfig))
    : [];

  const mappedCount = TABLES.filter(t => mappings[t.key].sheetIndex !== null).length;
  const totalImported = Object.values(importedTables).reduce((a, b) => a + b, 0);

  return (
    <div style={{ padding: '22px 24px', minHeight: '100%', background: '#EEF2F7' }}>
      {notification && (
        <div style={{ position: 'fixed', top: 20, right: 24, background: '#0F172A', color: 'white', borderRadius: 10, padding: '12px 18px', fontSize: 13, fontWeight: 600, zIndex: 1000, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          {notification}
        </div>
      )}

      {/* ── Page header ──────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0B1120', margin: 0, letterSpacing: '-0.025em' }}>Import Data</h1>
          <p style={{ fontSize: 13, color: '#64748B', margin: '3px 0 0', fontWeight: 500 }}>
            Upload your Excel file, map columns, and import data into each module.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {totalImported > 0 && (
            <button className="btn btn-success btn-sm" onClick={() => { onDataImported(); showNotif('Data applied to all modules.'); }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Apply to All Modules
            </button>
          )}
          {totalImported > 0 && (
            <button className="btn btn-danger btn-sm" onClick={clearAll}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="3,6 5,6 21,6" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
              Clear All Data
            </button>
          )}
        </div>
      </div>

      {/* ── Status strip ─────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'File Loaded', value: fileName || '—', sub: sheets.length ? `${sheets.length} sheets` : 'No file', color: sheets.length ? '#059669' : '#94A3B8', border: sheets.length ? '#6EE7B7' : '#E2E8F0' },
          { label: 'Sheets Detected', value: sheets.length, sub: 'In Excel file', color: '#1D4ED8', border: '#BFDBFE' },
          { label: 'Tables Mapped', value: `${mappedCount} / ${TABLES.length}`, sub: 'Sheet assigned', color: '#7C3AED', border: '#C4B5FD' },
          { label: 'Rows Imported', value: totalImported, sub: `${Object.keys(importedTables).length} tables`, color: '#059669', border: '#6EE7B7' },
        ].map(k => (
          <div key={k.label} style={{ background: 'white', border: `1px solid ${k.border}`, borderRadius: 12, padding: '12px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: k.color, fontFamily: 'JetBrains Mono, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k.value}</div>
            <div style={{ fontSize: 12, color: '#475569', marginTop: 2, fontWeight: 700 }}>{k.label}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Upload zone (shown when no file loaded) ───────── */}
      {step === 'upload' && (
        <div
          style={{ border: '2.5px dashed #CBD5E1', borderRadius: 16, padding: '60px 40px', textAlign: 'center', background: 'white', cursor: 'pointer', transition: 'border-color 0.15s' }}
          onClick={() => fileRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) { const dt = new DataTransfer(); dt.items.add(f); if (fileRef.current) { fileRef.current.files = dt.files; handleFile({ target: fileRef.current } as React.ChangeEvent<HTMLInputElement>); } }
          }}
        >
          <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)', border: '1.5px solid #BFDBFE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#0B1120', marginBottom: 7 }}>Drop your Excel file here or click to browse</div>
          <div style={{ fontSize: 13, color: '#64748B', marginBottom: 18 }}>
            Supports <strong>.xlsx</strong>, <strong>.xls</strong>, and <strong>.csv</strong>. Multiple sheets are handled automatically.
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'linear-gradient(135deg,#1D4ED8,#2563EB)', color: 'white', padding: '10px 24px', borderRadius: 10, fontSize: 13.5, fontWeight: 700 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {importing ? 'Reading file…' : 'Choose File'}
          </div>
        </div>
      )}
      <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={handleFile} />

      {/* ── Mapping UI (shown after file loaded) ──────────── */}
      {step === 'map' && sheets.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 14 }}>

          {/* Left: table list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <div style={{ background: 'white', border: '1px solid #DDE3ED', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '10px 14px', background: '#F4F7FB', borderBottom: '1px solid #DDE3ED', fontSize: 11, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Tables
              </div>
              {TABLES.map(t => {
                const m = mappings[t.key];
                const done = importedTables[t.key] != null;
                const mapped = m.sheetIndex !== null;
                return (
                  <div key={t.key}
                    onClick={() => setActiveTable(t.key)}
                    style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid #F8FAFC', background: activeTable === t.key ? '#EFF6FF' : 'white', borderLeft: activeTable === t.key ? '3px solid #1D4ED8' : '3px solid transparent', transition: 'all 0.1s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 12.5, fontWeight: activeTable === t.key ? 700 : 500, color: activeTable === t.key ? '#1D4ED8' : '#374151' }}>{t.label}</span>
                      {done ? (
                        <span style={{ fontSize: 10, background: '#DCFCE7', color: '#15803D', border: '1px solid #86EFAC', borderRadius: 100, padding: '1px 7px', fontWeight: 700 }}>{importedTables[t.key]}r</span>
                      ) : mapped ? (
                        <span style={{ fontSize: 10, background: '#DBEAFE', color: '#1D4ED8', border: '1px solid #93C5FD', borderRadius: 100, padding: '1px 7px', fontWeight: 700 }}>Mapped</span>
                      ) : (
                        <span style={{ fontSize: 10, color: '#94A3B8' }}>—</span>
                      )}
                    </div>
                    {m.sheetIndex !== null && (
                      <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        Sheet: {sheets[m.sheetIndex].name}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Import All button */}
            <button className="btn btn-primary" style={{ marginTop: 10, justifyContent: 'center' }} onClick={importAll}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Import All Mapped
            </button>
            <button className="btn btn-secondary btn-sm" style={{ marginTop: 6, justifyContent: 'center' }} onClick={() => { setStep('upload'); setSheets([]); setFileName(''); }}>
              Replace File
            </button>
          </div>

          {/* Right: column mapping for selected table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card" style={{ padding: '16px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#0B1120' }}>{activeTableConfig.label}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>{activeTableConfig.description}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {/* Sheet selector */}
                  <select className="form-input form-select" style={{ width: 200, fontSize: 12.5 }}
                    value={activeMapping.sheetIndex ?? ''}
                    onChange={e => setSheetForTable(activeTable, e.target.value === '' ? null : Number(e.target.value))}>
                    <option value="">— Select sheet —</option>
                    {sheets.map((s, i) => (
                      <option key={i} value={i}>{s.name} ({s.rows.length} rows)</option>
                    ))}
                  </select>
                  {activeMapping.sheetIndex !== null && (
                    <button className="btn btn-primary btn-sm" onClick={() => importTable(activeTable)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      Import This Table
                    </button>
                  )}
                </div>
              </div>

              {/* Column mapping grid */}
              {activeSheet && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                    Column Mapping — map your Excel columns to the expected fields
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                    {activeTableConfig.columns.map(col => (
                      <div key={col.field}>
                        <label style={{ fontSize: 10.5, fontWeight: 700, color: col.required ? '#B91C1C' : '#374151', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4, display: 'flex', gap: 4, alignItems: 'center' }}>
                          {col.label}
                          {col.required && <span style={{ color: '#EF4444' }}>*</span>}
                          {activeMapping.columnMap[col.field] && (
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><polyline points="20,6 9,17 4,12" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          )}
                        </label>
                        <select className="form-input form-select" style={{ fontSize: 12, height: 32, borderColor: col.required && !activeMapping.columnMap[col.field] ? '#FCA5A5' : '' }}
                          value={activeMapping.columnMap[col.field] || ''}
                          onChange={e => setColMap(activeTable, col.field, e.target.value)}>
                          <option value="">— skip —</option>
                          {activeSheet.cols.map((sc, ci) => <option key={`col-${ci}`} value={sc}>{sc}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!activeSheet && (
                <div style={{ textAlign: 'center', padding: '30px 0', color: '#94A3B8', fontSize: 13 }}>
                  Select a sheet from the dropdown above to start mapping columns.
                </div>
              )}
            </div>

            {/* Preview */}
            {activeSheet && previewRows.length > 0 && (
              <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '10px 14px', background: '#F4F7FB', borderBottom: '1px solid #DDE3ED', fontSize: 11.5, fontWeight: 700, color: '#374151', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#374151" strokeWidth="2"/><path d="M12 8v4M12 16h.01" stroke="#374151" strokeWidth="2" strokeLinecap="round"/></svg>
                  Preview — first 5 rows after mapping
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table" style={{ minWidth: activeTableConfig.columns.filter(c => activeMapping.columnMap[c.field]).length * 120 }}>
                    <thead>
                      <tr>
                        {activeTableConfig.columns.filter(c => activeMapping.columnMap[c.field]).map(c => <th key={c.field}>{c.label}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((row, ri) => (
                        <tr key={ri}>
                          {activeTableConfig.columns.filter(c => activeMapping.columnMap[c.field]).map(c => (
                            <td key={c.field} style={{ fontFamily: c.type === 'number' ? 'JetBrains Mono, monospace' : undefined, color: c.type === 'number' ? '#1D4ED8' : undefined }}>
                              {row[c.field] == null || row[c.field] === '' ? <span style={{ color: '#CBD5E1' }}>—</span> : String(row[c.field])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ padding: '8px 14px', borderTop: '1px solid #F1F5F9', fontSize: 11.5, color: '#94A3B8', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Showing 5 of {activeSheet.rows.length} rows · {Object.keys(activeMapping.columnMap).length} columns mapped</span>
                  {importedTables[activeTable] != null && (
                    <span style={{ color: '#16A34A', fontWeight: 700 }}>✓ {importedTables[activeTable]} rows imported</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Current data summary (always visible when data exists) ─── */}
      {totalImported > 0 && (
        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0B1120', marginBottom: 10 }}>Current Data Summary</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
            {TABLES.map(t => {
              const count = (store[t.key] as unknown[]).length;
              return (
                <div key={t.key} style={{ background: 'white', border: `1px solid ${count > 0 ? '#BBF7D0' : '#E2E8F0'}`, borderRadius: 10, padding: '10px 14px' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: count > 0 ? '#059669' : '#94A3B8', fontFamily: 'JetBrains Mono, monospace' }}>{count}</div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 2, fontWeight: 600 }}>{t.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
