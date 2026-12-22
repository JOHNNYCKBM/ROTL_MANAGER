import { apiRequest } from './api';

// Routes proposées dans le cahier des charges. À valider avec le backend Spring Boot.
const ROOT = '/api/v1/stocks';
const MOVEMENTS = '/api/v1/stock-movements';
const TRANSFERS = '/api/v1/stock-transfers';
const ADJUSTMENTS = '/api/v1/stock-adjustments';
const INVENTORIES = '/api/v1/inventories';

function queryString(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) query.set(key, String(value));
  });
  return query.toString();
}

function request(path, token, options = {}) {
  const headers = { Authorization: 'Bearer ' + token, ...options.headers };
  return apiRequest(path, { ...options, headers });
}

export const stockService = {
  list: (token, params = {}) => request(ROOT + (queryString(params) ? '?' + queryString(params) : ''), token),
  summary: (token, params = {}) => request(ROOT + '/summary' + (queryString(params) ? '?' + queryString(params) : ''), token),
  detail: (token, id) => request(ROOT + '/' + encodeURIComponent(id), token),
  stores: token => request('/api/v1/stores', token),
  categories: token => request('/api/v1/categories', token),
  alerts: (token, params = {}) => request('/api/v1/stock-alerts' + (queryString(params) ? '?' + queryString(params) : ''), token),
  movements: (token, params = {}) => request(MOVEMENTS + (queryString(params) ? '?' + queryString(params) : ''), token),
  entry: (token, payload) => request(MOVEMENTS + '/entries', token, { method: 'POST', body: JSON.stringify(payload) }),
  exit: (token, payload) => request(MOVEMENTS + '/exits', token, { method: 'POST', body: JSON.stringify(payload) }),
  transfer: (token, payload) => request(TRANSFERS, token, { method: 'POST', body: JSON.stringify(payload) }),
  dispatchTransfer: (token, id) => request(TRANSFERS + '/' + encodeURIComponent(id) + '/dispatch', token, { method: 'POST' }),
  receiveTransfer: (token, id) => request(TRANSFERS + '/' + encodeURIComponent(id) + '/receive', token, { method: 'POST' }),
  adjustment: (token, payload) => request(ADJUSTMENTS, token, { method: 'POST', body: JSON.stringify(payload) }),
  inventories: (token, params = {}) => request(INVENTORIES + (queryString(params) ? '?' + queryString(params) : ''), token),
  createInventory: (token, payload) => request(INVENTORIES, token, { method: 'POST', body: JSON.stringify(payload) }),
  submitInventory: (token, id) => request(INVENTORIES + '/' + encodeURIComponent(id) + '/submit', token, { method: 'POST' }),
  validateInventory: (token, id) => request(INVENTORIES + '/' + encodeURIComponent(id) + '/validate', token, { method: 'POST' }),
  async previewImport(token, file) {
    const body = new FormData();
    body.append('file', file);
    return request(ROOT + '/import/preview', token, { method: 'POST', body });
  },
  async confirmImport(token, file, storeId) {
    const body = new FormData();
    body.append('file', file);
    if (storeId) body.append('storeId', storeId);
    return request(ROOT + '/import', token, { method: 'POST', body });
  },
  async export(token, params = {}) {
    const base = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '');
    if (!base) throw new Error('VITE_API_BASE_URL n’est pas configurée.');
    const query = queryString(params);
    const response = await fetch(base + ROOT + '/export' + (query ? '?' + query : ''), {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    });
    if (!response.ok) throw new Error('Export Excel refusé par le serveur.');
    return response.blob();
  },
};
