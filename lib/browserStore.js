const KEYS = {
  reports: 'dangun-reports',
  orders: 'dangun-orders',
  payments: 'dangun-payments',
  entitlements: 'dangun-entitlements',
  pendingPayment: 'dangun-pending-payment',
  compatibility: 'dangun-compatibility'
};

function canUseStorage() {
  return typeof window !== 'undefined' && !!window.localStorage;
}

function readJson(key, fallback) {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function upsertById(list, item) {
  const next = Array.isArray(list) ? [...list] : [];
  const index = next.findIndex((entry) => entry.id === item.id);
  if (index >= 0) next[index] = { ...next[index], ...item };
  else next.unshift(item);
  return next;
}

export function saveReport(report) {
  if (!report?.id || !canUseStorage()) return;
  const reports = readJson(KEYS.reports, []);
  writeJson(KEYS.reports, upsertById(reports, report));
  window.localStorage.setItem(`report:${report.id}`, JSON.stringify(report));
  window.localStorage.setItem('latest-report', JSON.stringify(report));
  try {
    window.sessionStorage.setItem(`report:${report.id}`, JSON.stringify(report));
  } catch {}
}

export function getReport(reportId) {
  if (!reportId || !canUseStorage()) return null;
  try {
    const exact = window.localStorage.getItem(`report:${reportId}`) || window.sessionStorage.getItem(`report:${reportId}`);
    if (exact) return JSON.parse(exact);
    const reports = readJson(KEYS.reports, []);
    return reports.find((item) => item.id === reportId) || null;
  } catch {
    return null;
  }
}

export function listReports() {
  return readJson(KEYS.reports, []);
}

export function saveCompatibility(report) {
  if (!report?.id) return;
  const list = readJson(KEYS.compatibility, []);
  writeJson(KEYS.compatibility, upsertById(list, report));
  if (canUseStorage()) {
    window.localStorage.setItem(`compatibility:${report.id}`, JSON.stringify(report));
    window.localStorage.setItem('latest-compatibility', JSON.stringify(report));
  }
}

export function getCompatibility(reportId) {
  if (!reportId || !canUseStorage()) return null;
  try {
    const exact = window.localStorage.getItem(`compatibility:${reportId}`) || window.sessionStorage.getItem(`compatibility:${reportId}`);
    if (exact) return JSON.parse(exact);
  } catch {}
  const list = readJson(KEYS.compatibility, []);
  return list.find((item) => item.id === reportId) || null;
}

export function listCompatibilityReports() {
  return readJson(KEYS.compatibility, []);
}

export function saveOrder(order) {
  if (!order?.id) return;
  const orders = readJson(KEYS.orders, []);
  writeJson(KEYS.orders, upsertById(orders, order));
}

export function listOrders() {
  return readJson(KEYS.orders, []);
}

export function savePayment(payment) {
  if (!payment?.id) return;
  const payments = readJson(KEYS.payments, []);
  writeJson(KEYS.payments, upsertById(payments, payment));
}

export function listPayments() {
  return readJson(KEYS.payments, []);
}

export function saveEntitlement(entitlement) {
  if (!entitlement?.id) return;
  const entitlements = readJson(KEYS.entitlements, []);
  writeJson(KEYS.entitlements, upsertById(entitlements, entitlement));
}

export function listEntitlements() {
  return readJson(KEYS.entitlements, []);
}

export function getActiveEntitlementForReport(reportId) {
  if (!reportId) return null;
  const entitlements = listEntitlements();
  return entitlements.find((item) => item.status === 'active' && item.reportId === reportId && ['saju_premium_report', 'premium_30d'].includes(item.productCode)) || null;
}

export function getActiveEntitlementForCompatibility(compatibilityId) {
  if (!compatibilityId) return null;
  const entitlements = listEntitlements();
  return entitlements.find((item) => item.status === 'active' && item.compatibilityId === compatibilityId && item.productCode === 'compatibility_report') || null;
}

export function hasPremiumAccess(reportId) {
  return !!getActiveEntitlementForReport(reportId);
}

export function hasCompatibilityAccess(compatibilityId) {
  return !!getActiveEntitlementForCompatibility(compatibilityId);
}

export function setPendingPayment(payload) {
  writeJson(KEYS.pendingPayment, payload);
}

export function getPendingPayment() {
  return readJson(KEYS.pendingPayment, null);
}

export function clearPendingPayment() {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(KEYS.pendingPayment);
}

export function finalizeLocalPayment({ orderId, paymentKey, amount, provider = 'payapp' }) {
  const orders = readJson(KEYS.orders, []);
  const order = orders.find((item) => item.id === orderId);
  if (!order) {
    throw new Error('브라우저에 저장된 주문을 찾을 수 없습니다. 같은 기기에서 다시 시도해 주세요.');
  }

  const paidOrder = {
    ...order,
    status: 'paid',
    paidAt: new Date().toISOString()
  };
  writeJson(KEYS.orders, upsertById(orders, paidOrder));

  const payment = {
    id: `payment_${orderId}`,
    orderId,
    paymentKey: paymentKey || `payapp_${orderId}`,
    amount: Number(amount || order.amount || 0),
    provider,
    status: 'done',
    createdAt: new Date().toISOString()
  };
  savePayment(payment);

  const existingEntitlement = listEntitlements().find((item) => item.orderId === orderId);
  const entitlement = existingEntitlement || {
    id: `entitlement_${orderId}`,
    orderId,
    productCode: paidOrder.productCode,
    reportId: paidOrder.reportId || null,
    compatibilityId: paidOrder.compatibilityId || null,
    status: 'active',
    grantedAt: new Date().toISOString()
  };
  saveEntitlement(entitlement);
  clearPendingPayment();

  return { order: paidOrder, payment, entitlement };
}
