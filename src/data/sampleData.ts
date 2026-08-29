// Re-exports from the mutable store so all pages get live data automatically.
// To populate: use the Import Data page to upload an Excel file.
export { store as _store } from './store';
import { store } from './store';

export const materials = store.materials;
export const products = store.products;
export const batches = store.batches;
export const indents = store.indents;
export const salesOrders = store.salesOrders;
export const notifications = store.notifications;
export const auditTrail = store.auditTrail;
export const nonMovingMaterials = store.nonMovingMaterials;
export const materialPlanningData = store.materialPlanningData;
export const monthlyChartData = store.monthlyChartData;
export const inventoryByType = store.inventoryByType;
export const availabilityData = store.availabilityData;
