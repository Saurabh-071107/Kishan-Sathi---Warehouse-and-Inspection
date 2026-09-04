const BASE_URL = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? `http://${window.location.hostname}:3000/api` : 'http://localhost:3000/api');

export function getToken() {
  return sessionStorage.getItem('ks_token') || localStorage.getItem('ks_token');
}

export function getCurrentUser() {
  const sessionUser = sessionStorage.getItem('ks_user');
  if (sessionUser) {
    try { return JSON.parse(sessionUser); } catch (_) {}
  }
  const localUser = localStorage.getItem('ks_user');
  if (localUser) {
    try { return JSON.parse(localUser); } catch (_) {}
  }
  return null;
}

export function getWarehouseId() {
  const user = getCurrentUser();
  return (
    user?.warehouse_id ||
    sessionStorage.getItem('ks_warehouse_id') ||
    localStorage.getItem('ks_warehouse_id') ||
    'wh_jaipur_001'
  );
}

export function getDarkstoreId() {
  const user = getCurrentUser();
  return (
    user?.darkstore_id ||
    sessionStorage.getItem('ks_darkstore_id') ||
    localStorage.getItem('ks_darkstore_id') ||
    'ds_jaipur_001'
  );
}

export function initPortalSession(targetRole) {
  // Check if we already have saved session for this role
  const savedRoleData = localStorage.getItem(`ks_role_${targetRole}`);
  if (savedRoleData) {
    try {
      const parsed = JSON.parse(savedRoleData);
      if (parsed.token && parsed.user) {
        sessionStorage.setItem('ks_token', parsed.token);
        sessionStorage.setItem('ks_user', JSON.stringify(parsed.user));
        if (parsed.warehouse_id) sessionStorage.setItem('ks_warehouse_id', parsed.warehouse_id);
        if (parsed.darkstore_id) sessionStorage.setItem('ks_darkstore_id', parsed.darkstore_id);
        return parsed.user;
      }
    } catch (_) {}
  }
  return null;
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

export async function loginWarehouse(username, password) {
  const data = await apiFetch('/auth/login/warehouse', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  const token = data.data.token;
  const user = { ...data.data.user, warehouse_id: data.data.warehouse?.id || 'wh_jaipur_001', role: 'warehouse_manager' };
  
  // Save to current tab's sessionStorage
  sessionStorage.setItem('ks_token', token);
  sessionStorage.setItem('ks_user', JSON.stringify(user));
  sessionStorage.setItem('ks_warehouse_id', user.warehouse_id);

  // Also save to localStorage for role restore
  localStorage.setItem('ks_token', token);
  localStorage.setItem('ks_user', JSON.stringify(user));
  localStorage.setItem('ks_warehouse_id', user.warehouse_id);
  localStorage.setItem('ks_role_warehouse_manager', JSON.stringify({ token, user, warehouse_id: user.warehouse_id }));

  return data.data;
}

export async function loginDarkstore(username, password) {
  const data = await apiFetch('/auth/login/darkstore', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  const token = data.data.token;
  const darkstoreId = data.data.darkstore?.id || 'ds_jaipur_001';
  const user = { ...data.data.user, darkstore_id: darkstoreId, role: 'darkstore_manager' };
  
  // Save to current tab's sessionStorage
  sessionStorage.setItem('ks_token', token);
  sessionStorage.setItem('ks_user', JSON.stringify(user));
  sessionStorage.setItem('ks_darkstore_id', darkstoreId);

  // Also save to localStorage for role restore
  localStorage.setItem('ks_token', token);
  localStorage.setItem('ks_user', JSON.stringify(user));
  localStorage.setItem('ks_darkstore_id', darkstoreId);
  localStorage.setItem('ks_role_darkstore_manager', JSON.stringify({ token, user, darkstore_id: darkstoreId }));

  return data.data;
}

export function logoutWarehouse() {
  sessionStorage.removeItem('ks_token');
  sessionStorage.removeItem('ks_user');
  sessionStorage.removeItem('ks_darkstore_id');
  sessionStorage.removeItem('ks_warehouse_id');
  localStorage.removeItem('ks_token');
  localStorage.removeItem('ks_user');
}

export async function getDashboardStats() {
  const wId = getWarehouseId();
  if (!wId) throw new Error('No warehouse assigned');
  return apiFetch(`/warehouses/${wId}/stats`);
}

export async function getStock() {
  const wId = getWarehouseId();
  return apiFetch(`/warehouses/${wId}/stock`);
}

export async function updateStockItem(itemId, payload) {
  const wId = getWarehouseId();
  return apiFetch(`/warehouses/${wId}/stock/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function getBroadcasts(query = {}) {
  const wId = getWarehouseId();
  const q = new URLSearchParams({ warehouse_id: wId, ...query });
  return apiFetch(`/orders/broadcasts?${q}`);
}

export async function publishBroadcastRequirement(payload) {
  return apiFetch('/orders/broadcasts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function completeBroadcastPickup(broadcastId) {
  return apiFetch(`/orders/broadcasts/${broadcastId}/complete`, {
    method: 'POST',
  });
}

export async function getFarmerOrders(status) {
  const wId = getWarehouseId();
  const q = new URLSearchParams({ to_id: wId, type: 'farmer_to_warehouse', ...(status ? { status } : {}) });
  return apiFetch(`/orders?${q}`);
}

export async function createOrder(payload) {
  return apiFetch('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getDarkstoreOrders(status) {
  const wId = getWarehouseId();
  const q = new URLSearchParams({ to_id: wId, type: 'darkstore_to_warehouse', ...(status ? { status } : {}) });
  return apiFetch(`/orders?${q}`);
}

export async function updateOrderStatus(orderId, status, notes) {
  return apiFetch(`/orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, notes }),
  });
}

export async function getPendingVerifications() {
  const wId = getWarehouseId();
  return apiFetch(`/produce?warehouse_id=${wId}&status=pending_inspection`);
}

export async function getAllProduceForWarehouse() {
  const wId = getWarehouseId();
  return apiFetch(`/produce?warehouse_id=${wId}`);
}

export async function updateProduce(id, payload) {
  return apiFetch(`/produce/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function getInspections(result) {
  const wId = getWarehouseId();
  const q = new URLSearchParams({ warehouse_id: wId, ...(result ? { result } : {}) });
  return apiFetch(`/inspections?${q}`);
}

export async function createInspection(payload) {
  return apiFetch('/inspections', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateInspection(id, payload) {
  return apiFetch(`/inspections/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function getNotifications() {
  return apiFetch('/notifications');
}

export async function markNotificationRead(id) {
  return apiFetch(`/notifications/${id}/read`, { method: 'PUT' });
}

export async function markAllNotificationsRead() {
  return apiFetch('/notifications/read-all', { method: 'PUT' });
}

export async function getDemandData() {
  return apiFetch('/consumers/mandi-rates');
}

export async function getDemandForecast() {
  const wId = getWarehouseId() || 'wh_jaipur_001';
  return apiFetch(`/warehouses/${wId}/demand-forecast`);
}

// ─── Darkstore Specific APIs ───────────────────────────────────────

export async function getDarkstoreStats() {
  const dsId = getDarkstoreId();
  if (!dsId) throw new Error('No darkstore assigned');
  return apiFetch(`/darkstores/${dsId}/stats`);
}

export async function getDarkstoreStock(query = {}) {
  const dsId = getDarkstoreId();
  if (!dsId) throw new Error('No darkstore assigned');
  const q = new URLSearchParams(query);
  return apiFetch(`/darkstores/${dsId}/stock?${q}`);
}

export async function updateDarkstoreStockItem(itemId, payload) {
  const dsId = getDarkstoreId();
  return apiFetch(`/darkstores/${dsId}/stock/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function addDarkstoreStockItem(payload) {
  const dsId = getDarkstoreId();
  return apiFetch(`/darkstores/${dsId}/stock`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getDarkstoreCustomerOrders(query = {}) {
  const dsId = getDarkstoreId();
  if (!dsId) throw new Error('No darkstore assigned');
  const q = new URLSearchParams(query);
  return apiFetch(`/darkstores/${dsId}/customer-orders?${q}`);
}

export async function updateDarkstoreCustomerOrderStatus(orderId, status, notes) {
  const dsId = getDarkstoreId();
  return apiFetch(`/darkstores/${dsId}/customer-orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, notes }),
  });
}

export async function getDarkstoreWarehouseOrders(status) {
  const dsId = getDarkstoreId();
  if (!dsId) throw new Error('No darkstore assigned');
  const q = new URLSearchParams(status ? { status } : {});
  return apiFetch(`/darkstores/${dsId}/warehouse-orders?${q}`);
}

export async function getAvailableWarehousesForRestock(product_name) {
  const dsId = getDarkstoreId();
  if (!dsId) throw new Error('No darkstore assigned');
  const q = new URLSearchParams(product_name ? { product_name } : {});
  return apiFetch(`/darkstores/${dsId}/available-warehouses?${q}`);
}

export async function placeDarkstoreWarehouseOrder(payload) {
  const dsId = getDarkstoreId();
  return apiFetch(`/darkstores/${dsId}/warehouse-orders`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function receiveDarkstoreWarehouseOrder(orderId) {
  const dsId = getDarkstoreId();
  return apiFetch(`/darkstores/${dsId}/warehouse-orders/${orderId}/receive`, {
    method: 'POST',
  });
}

export async function getDarkstoreReports() {
  const dsId = getDarkstoreId();
  if (!dsId) throw new Error('No darkstore assigned');
  return apiFetch(`/darkstores/${dsId}/reports`);
}

export async function getDarkstoreDemandForecast() {
  const dsId = getDarkstoreId() || 'ds_jaipur_central_01';
  return apiFetch(`/darkstores/${dsId}/demand-forecast`);
}

export async function getDarkstoreProfile() {
  const dsId = getDarkstoreId();
  if (!dsId) throw new Error('No darkstore assigned');
  return apiFetch(`/darkstores/${dsId}`);
}

export async function updateDarkstoreSettings(payload) {
  const dsId = getDarkstoreId();
  return apiFetch(`/darkstores/${dsId}/settings`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// ─── AI Models Integration APIs ────────────────────────────────────

export async function getAIStatus() {
  return apiFetch('/ai/status');
}

export async function predictFreshness(payload) {
  return apiFetch('/ai/predict-freshness', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function predictPrice(payload) {
  return apiFetch('/ai/predict-price', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function predictShelfLife(payload) {
  return apiFetch('/ai/predict-shelf-life', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function predictDemand(payload) {
  return apiFetch('/ai/predict-demand', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function batchAIInspection(payload) {
  return apiFetch('/ai/batch-inspection', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

