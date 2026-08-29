// Central mutable data store — persisted in localStorage.
// All pages import via sampleData.ts which re-exports from here.
// Incrementing App.tsx dataVersion after mutating triggers re-renders.

export interface Material {
  code: string; name: string; type: string; category: string; uom: string;
  supplier: string; manufacturer: string; leadTime: number; moq: number;
  minStock: number; reorderLevel: number; safetyStock: number;
  presentStock: number; reqQty: number; status: string;
  shelfLife: number; storageCondition: string;
}

export interface Product {
  code: string; name: string; type: string; form: string; packType: string;
  packSize: number; count: number; batchSizeKg: number; batchSizeUnits: number;
  batchSizePacks: number; packStyle: string; active: boolean;
}

export interface Batch {
  materialCode: string; materialName: string; batchNo: string; arNo: string;
  qtyReceived: number; presentStock: number; uom: string; mfgDate: string;
  expDate: string; receiptDate: string; grnNo: string; grnDate: string;
  poNo: string; warehouse: string; location: string; status: string;
  supplier: string; manufacturer: string; daysToExpiry: number;
}

export interface Indent {
  indentNo: string; requestDate: string; requiredDate: string; department: string;
  product: string; productionBatch: string; materialCode: string; materialName: string;
  materialType: string; reqQty: number; availableStock: number; bufferQty: number;
  moq: number; proposedOrderQty: number; supplier: string; expectedDelivery: string | null;
  priority: string; status: string; aging: number; remarks: string; responsiblePerson: string;
}

export interface SalesOrder {
  soNo: string; customer: string; orderDate: string; product: string; productCode: string;
  qty: number; uom: string; requiredDelivery: string; plannedProduction: string;
  plannedDispatch: string; suppliedQty: number; pendingQty: number; status: string; value: number;
}

export interface Notification {
  id: number; type: string; title: string; message: string; time: string;
  read: boolean; category: string; relatedTo: string;
}

export interface AuditEntry {
  id: number; dateTime: string; user: string; role: string; action: string;
  module: string; reference: string; oldValue: string; newValue: string;
  reason: string; approval: string; ip: string; system: string;
}

export interface NonMovingMaterial {
  code: string; name: string; type: string; presentStock: number; uom: string;
  lastMovementDate: string; daysNoMovement: number; value: number; status: string;
  agingCategory: string; daysSinceMovement: number; qty: number;
  batchNo: string; warehouse: string; lastMovement: string; action: string;
}

export interface MonthlyChart {
  month: string; requirement: number; available: number; shortage: number;
  indents: number; salesOrders: number;
}

export interface ChartSlice { name: string; value: number; color: string }

export interface MaterialPlanningRow {
  product: string; productCode: string; itemNo: number; form: string; packType: string;
  packSize: number; count: number; batchSizeKg: number; batchSizeUnits: number;
  batchSizePacks: number; packStyle: string; materialCode: string; materialName: string;
  materialType: string; reqQty: number; bufferQty: number;
  m1: number; m2: number; m3: number; m4: number; total: number;
  m1Req: number; m2Req: number; m3Req: number; m4Req: number; totalSku: number;
  m1Total: number; m2Total: number; m3Total: number; m4Total: number; totalReq: number;
  presentStock: number; m1StockLeft: number; m2StockLeft: number; m3StockLeft: number; m4StockLeft: number;
  excessShort: number; stockSufficientFor: string; status: string;
}

export interface AccessRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  pageKey: string;
  pageName: string;
  reason: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'denied';
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface DataStore {
  materials: Material[];
  products: Product[];
  batches: Batch[];
  indents: Indent[];
  salesOrders: SalesOrder[];
  notifications: Notification[];
  auditTrail: AuditEntry[];
  nonMovingMaterials: NonMovingMaterial[];
  materialPlanningData: MaterialPlanningRow[];
  monthlyChartData: MonthlyChart[];
  inventoryByType: ChartSlice[];
  availabilityData: ChartSlice[];
  accessRequests: AccessRequest[];
  userModuleOverrides: Record<string, string[]>;
}

const STORAGE_KEY = 'anaga_mrp_data';

function defaultStore(): DataStore {
  return {
    materials: [], products: [], batches: [], indents: [], salesOrders: [],
    notifications: [], auditTrail: [], nonMovingMaterials: [],
    materialPlanningData: [], monthlyChartData: [], inventoryByType: [], availabilityData: [],
    accessRequests: [], userModuleOverrides: {},
  };
}

function loadStore(): DataStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultStore(), ...JSON.parse(raw) };
  } catch {}
  return defaultStore();
}

// The single mutable store instance
export const store: DataStore = loadStore();

export function saveStore() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch {}
}

export function clearStore() {
  const blank = defaultStore();
  Object.assign(store, blank);
  saveStore();
}

// Replace a collection and persist
export function setCollection<K extends keyof DataStore>(key: K, data: DataStore[K]) {
  (store[key] as DataStore[K]) = data;
  saveStore();
}

export function updateItem<K extends keyof DataStore>(
  key: K,
  index: number,
  item: DataStore[K] extends (infer T)[] ? T : never
) {
  (store[key] as unknown[])[index] = item;
  saveStore();
}

export function addAccessRequest(
  userId: string,
  userName: string,
  userRole: string,
  pageKey: string,
  pageName: string,
  reason: string
) {
  const req: AccessRequest = {
    id: `REQ-${Date.now()}`,
    userId, userName, userRole, pageKey, pageName, reason,
    requestedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    status: 'pending',
  };
  if (!store.accessRequests) store.accessRequests = [];
  store.accessRequests.push(req);

  // Add notification visible to super admin
  const notifId = Math.random();
  const notif: Notification = {
    id: notifId,
    type: 'info',
    title: `Access Request: ${pageName}`,
    message: `${userName} (${userRole}) is requesting access to ${pageName}. Reason: ${reason}`,
    time: req.requestedAt,
    read: false,
    category: 'Access Control',
    relatedTo: req.id,
  };
  store.notifications.unshift(notif);
  saveStore();
  return req;
}

export function resolveAccessRequest(
  reqId: string,
  approved: boolean,
  resolvedBy: string
) {
  if (!store.accessRequests) return;
  const req = store.accessRequests.find(r => r.id === reqId);
  if (!req) return;
  req.status = approved ? 'approved' : 'denied';
  req.resolvedBy = resolvedBy;
  req.resolvedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');

  if (approved) {
    if (!store.userModuleOverrides) store.userModuleOverrides = {};
    const current = store.userModuleOverrides[req.userId] || [];
    if (!current.includes(req.pageKey)) {
      store.userModuleOverrides[req.userId] = [...current, req.pageKey];
    }
  }

  // Add resolution notification
  const notif: Notification = {
    id: Math.random(),
    type: approved ? 'info' : 'warning',
    title: approved ? `Access Granted: ${req.pageName}` : `Access Denied: ${req.pageName}`,
    message: approved
      ? `${resolvedBy} has approved your access request for ${req.pageName}.`
      : `${resolvedBy} has denied your access request for ${req.pageName}.`,
    time: req.resolvedAt!,
    read: false,
    category: 'Access Control',
    relatedTo: reqId,
  };
  store.notifications.push(notif);
  saveStore();
}

// Derive chart data from materials + indents + salesOrders
export function recomputeCharts() {
  // availabilityData
  const total = store.materials.length;
  if (total > 0) {
    const sufficient = store.materials.filter(m => m.presentStock >= m.reqQty).length;
    const critical = store.materials.filter(m => m.status === 'critical').length;
    const warning = store.materials.filter(m => m.status === 'warning').length;
    const monitoring = store.materials.filter(m => m.status === 'monitoring').length;
    store.availabilityData = [
      { name: 'Sufficient', value: sufficient, color: '#22C55E' },
      { name: 'Critical', value: critical, color: '#EF4444' },
      { name: 'Warning', value: warning, color: '#F97316' },
      { name: 'Monitoring', value: monitoring, color: '#EAB308' },
    ].filter(d => d.value > 0);
  } else {
    store.availabilityData = [];
  }

  // inventoryByType
  const typeMap: Record<string, number> = {};
  for (const m of store.materials) {
    typeMap[m.type] = (typeMap[m.type] || 0) + m.presentStock;
  }
  const typeColors: Record<string, string> = { API: '#1D4ED8', Excipient: '#7C3AED', 'Primary Packaging': '#0284C7', 'Secondary Packaging': '#0369A1' };
  const typeTotal = Object.values(typeMap).reduce((a, b) => a + b, 0) || 1;
  store.inventoryByType = Object.entries(typeMap).map(([name, val]) => ({
    name, value: Math.round((val / typeTotal) * 100),
    color: typeColors[name] || '#64748B',
  }));

  // monthlyChartData — derive from indents grouped by month
  const monthMap: Record<string, { requirement: number; available: number; shortage: number; indents: number; salesOrders: number }> = {};
  for (const ind of store.indents) {
    const month = ind.requestDate?.substring(0, 7) || 'Unknown';
    if (!monthMap[month]) monthMap[month] = { requirement: 0, available: 0, shortage: 0, indents: 0, salesOrders: 0 };
    monthMap[month].requirement += ind.reqQty || 0;
    monthMap[month].available += ind.availableStock || 0;
    monthMap[month].shortage += Math.max(0, (ind.reqQty || 0) - (ind.availableStock || 0));
    monthMap[month].indents += 1;
  }
  for (const so of store.salesOrders) {
    const month = so.orderDate?.substring(0, 7) || 'Unknown';
    if (!monthMap[month]) monthMap[month] = { requirement: 0, available: 0, shortage: 0, indents: 0, salesOrders: 0 };
    monthMap[month].salesOrders += 1;
  }
  store.monthlyChartData = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, vals]) => ({ month: month.replace(/^\d{4}-/, ''), ...vals }));

  // Derive nonMovingMaterials from batches + materials
  const today = new Date();
  const nonMoving: NonMovingMaterial[] = [];
  const seenBatch = new Set<string>();
  for (const b of store.batches) {
    const key = b.batchNo || b.materialCode;
    if (seenBatch.has(key)) continue;
    seenBatch.add(key);
    const lastDate = b.grnDate || b.receiptDate || '';
    const diffDays = lastDate
      ? Math.floor((today.getTime() - new Date(lastDate).getTime()) / 86400000)
      : 999;
    if (diffDays < 30) continue;
    const aging = diffDays > 180 ? 'Dead Stock (180d+)' : diffDays > 90 ? 'Non-Moving (90d+)' : 'Slow Moving (30d+)';
    nonMoving.push({
      code: b.materialCode || '',
      name: b.materialName || '',
      type: '',
      presentStock: b.presentStock || 0,
      uom: b.uom || '',
      lastMovementDate: lastDate,
      daysNoMovement: diffDays,
      value: (b.presentStock || 0) * 100,
      status: aging,
      agingCategory: aging,
      daysSinceMovement: diffDays,
      qty: b.presentStock || 0,
      batchNo: b.batchNo || '',
      warehouse: b.warehouse || '',
      lastMovement: lastDate,
      action: diffDays > 180 ? 'Dispose / Write-off' : 'Review',
    });
  }
  // Also add materials with zero movement not covered by batches
  for (const m of store.materials) {
    if (m.presentStock <= 0) continue;
    const hasBatch = store.batches.some(b => b.materialCode === m.code);
    if (hasBatch) continue;
    nonMoving.push({
      code: m.code, name: m.name, type: m.type, presentStock: m.presentStock,
      uom: m.uom, lastMovementDate: '', daysNoMovement: 999, value: m.presentStock * 100,
      status: 'Non-Moving (90d+)', agingCategory: 'Non-Moving (90d+)', daysSinceMovement: 999,
      qty: m.presentStock, batchNo: '', warehouse: '', lastMovement: '', action: 'Review',
    });
  }
  if (nonMoving.length > 0) store.nonMovingMaterials = nonMoving;

  // Derive materialPlanningData from materials + indents (if empty)
  if (store.materialPlanningData.length === 0 && store.materials.length > 0) {
    store.materialPlanningData = store.materials.map((m, idx) => {
      const relatedIndents = store.indents.filter(i => i.materialCode === m.code || i.materialName === m.name);
      const reqQty = relatedIndents.reduce((s, i) => s + (i.reqQty || 0), 0) || m.reqQty || 0;
      const bufferQty = Math.round(reqQty * 0.1);
      const perMonth = Math.round(reqQty / 4);
      const excessShort = m.presentStock - (reqQty + bufferQty);
      return {
        product: store.products[idx % Math.max(store.products.length, 1)]?.name || 'Product',
        productCode: store.products[idx % Math.max(store.products.length, 1)]?.code || '',
        itemNo: idx + 1,
        form: store.products[idx % Math.max(store.products.length, 1)]?.form || '',
        packType: store.products[idx % Math.max(store.products.length, 1)]?.packType || '',
        packSize: store.products[idx % Math.max(store.products.length, 1)]?.packSize || 0,
        count: store.products[idx % Math.max(store.products.length, 1)]?.count || 0,
        batchSizeKg: store.products[idx % Math.max(store.products.length, 1)]?.batchSizeKg || 0,
        batchSizeUnits: store.products[idx % Math.max(store.products.length, 1)]?.batchSizeUnits || 0,
        batchSizePacks: store.products[idx % Math.max(store.products.length, 1)]?.batchSizePacks || 0,
        packStyle: store.products[idx % Math.max(store.products.length, 1)]?.packStyle || '',
        materialCode: m.code, materialName: m.name, materialType: m.type,
        reqQty, bufferQty,
        m1: 1, m2: 1, m3: 1, m4: 1, total: 4,
        m1Req: perMonth, m2Req: perMonth, m3Req: perMonth, m4Req: perMonth, totalSku: reqQty,
        m1Total: perMonth + bufferQty, m2Total: perMonth, m3Total: perMonth, m4Total: perMonth, totalReq: reqQty + bufferQty,
        presentStock: m.presentStock,
        m1StockLeft: m.presentStock - perMonth,
        m2StockLeft: m.presentStock - perMonth * 2,
        m3StockLeft: m.presentStock - perMonth * 3,
        m4StockLeft: m.presentStock - reqQty,
        excessShort,
        stockSufficientFor: excessShort >= 0 ? '4+ months' : `${Math.max(0, Math.floor(m.presentStock / Math.max(perMonth, 1)))} months`,
        status: m.status || (excessShort < 0 ? 'critical' : 'success'),
      };
    });
  }

  saveStore();
}
