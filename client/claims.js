import api from './api.js';

export const submitClaim = (itemId, values) =>
  api.post(`/items/${itemId}/claims`, values).then((r) => r.data.data.claim);

export const getItemClaims = (itemId) =>
  api.get(`/items/${itemId}/claims`).then((r) => r.data.data.claims);

export const getReceivedClaims = () =>
  api.get('/claims/received').then((r) => r.data.data.claims);

export const getSentClaims = () =>
  api.get('/claims/sent').then((r) => r.data.data.claims);

export const updateClaim = (id, status) =>
  api.patch(`/claims/${id}`, { status }).then((r) => r.data.data.claim);
