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
  async export(token, params = {}) {
    const base = import.meta.env.VITE_API_BASE_URL?.replace(/[/]$/, '');
    if (!base) throw new Error('VITE_API_BASE_URL n’est pas configurée.');
    const query = new URLSearchParams(Object.entries(params).filter(([,v]) => v !== '' && v != null));
    const response = await fetch(base + ROOT + '/export' + (query.size ? '?' + query.toString() : ''), { headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' } });
    if (!response.ok) throw new Error('Export Excel refusé par le serveur.');
    return response.blob();
  },
  import: (token, file) => { const body = new FormData(); body.append('file', file); return request(ROOT + '/import', token, { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body }); },
};
