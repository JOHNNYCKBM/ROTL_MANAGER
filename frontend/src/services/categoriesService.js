import { apiRequest } from './api';

// Contrat proposé à confirmer avec le développeur Spring Boot.
// Les appels ne sont utilisés qu'en mode connecté ; le mode aperçu est local.
const ROOT = '/api/v1/categories';

function request(path, token, options = {}) {
  return apiRequest(path, { ...options, headers: { Authorization: `Bearer ${token}`, ...options.headers } });
}

export const categoriesService = {
  list(token) { return request(ROOT, token); },
  statistics(token) { return request(`${ROOT}/statistics`, token); },
  get(token, id) { return request(`${ROOT}/${encodeURIComponent(id)}`, token); },
  create(token, payload) {
    return request(ROOT, token, { method: 'POST', body: JSON.stringify(payload) });
  },
  update(token, id, payload) {
    return request(`${ROOT}/${encodeURIComponent(id)}`, token, { method: 'PUT', body: JSON.stringify(payload) });
  },
  activate(token, id) {
    return request(`${ROOT}/${encodeURIComponent(id)}/activate`, token, { method: 'PATCH', body: JSON.stringify({}) });
  },
  suspend(token, id) {
    return request(`${ROOT}/${encodeURIComponent(id)}/suspend`, token, { method: 'PATCH', body: JSON.stringify({}) });
  },
  remove(token, id) {
    return request(`${ROOT}/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
  },
};
