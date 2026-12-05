import { apiRequest } from './api';

// Routes indicatives à confirmer avec le développeur Spring Boot.
const ROOT = '/api/v1/products';
function request(path, token, options = {}) {
  const headers = { Authorization: 'Bearer ' + token, ...options.headers };
  return apiRequest(path, { ...options, headers });
}
export const productsService = {
  list: (token) => request(ROOT, token),
  categories: (token) => request('/api/v1/categories', token),
  create: (token, body) => request(ROOT, token, { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body }),
  update: (token, id, body) => request(ROOT + '/' + encodeURIComponent(id), token, { method: 'PUT', headers: { Authorization: 'Bearer ' + token }, body }),
  remove: (token, id) => request(ROOT + '/' + encodeURIComponent(id), token, { method: 'DELETE' }),
  import: (token, file) => { const body = new FormData(); body.append('file', file); return request(ROOT + '/import', token, { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body }); },
};
