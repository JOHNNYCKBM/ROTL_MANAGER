import { apiRequest } from './api';

// Contrat proposé à confirmer avec le développeur Spring Boot.
// Les appels ne sont utilisés qu'en mode connecté ; le mode aperçu est local.
const ROOT = '/api/v1/categories';

export const categoriesService = {
  list() { return apiRequest(ROOT); },
  statistics() { return apiRequest(`${ROOT}/statistics`); },
  get(id) { return apiRequest(`${ROOT}/${encodeURIComponent(id)}`); },
  create(payload) {
    return apiRequest(ROOT, { method: 'POST', body: JSON.stringify(payload) });
  },
  update(id, payload) {
    return apiRequest(`${ROOT}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  },
  activate(id) {
    return apiRequest(`${ROOT}/${encodeURIComponent(id)}/activate`, { method: 'PATCH' });
  },
  suspend(id) {
    return apiRequest(`${ROOT}/${encodeURIComponent(id)}/suspend`, { method: 'PATCH' });
  },
  remove(id) {
    return apiRequest(`${ROOT}/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
