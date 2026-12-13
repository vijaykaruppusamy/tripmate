import { apiRequest } from './client';

export const authApi = {
  register(payload) {
    return apiRequest('/auth/register', { method: 'POST', body: payload });
  },
  login(payload) {
    return apiRequest('/auth/login', { method: 'POST', body: payload });
  },
  me(token) {
    return apiRequest('/auth/me', { token });
  },
};

export const destinationApi = {
  featured() {
    return apiRequest('/destinations/featured');
  },
  list(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'all') qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/destinations${suffix}`);
  },
  details(slugOrId) {
    return apiRequest(`/destinations/${encodeURIComponent(slugOrId)}`);
  },
};

export const searchApi = {
  search(params = {}, signal) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== null) qs.set(k, String(v));
    });
    return apiRequest(`/search?${qs.toString()}`, { signal });
  },
};

export const weatherApi = {
  forecast({ lat, lng, destination }, signal) {
    const qs = new URLSearchParams();
    if (lat !== undefined && lng !== undefined) {
      qs.set('lat', String(lat));
      qs.set('lng', String(lng));
    }
    if (destination) qs.set('destination', destination);
    return apiRequest(`/weather?${qs.toString()}`, { signal });
  },
};

export const itineraryApi = {
  generate(payload, signal) {
    return apiRequest('/itineraries/generate', {
      method: 'POST',
      body: payload,
      signal,
    });
  },
  recalculate(payload) {
    return apiRequest('/itineraries/recalculate', {
      method: 'POST',
      body: payload,
    });
  },
};

export const userApi = {
  updateProfile(token, payload) {
    return apiRequest('/users/me', { method: 'PATCH', token, body: payload });
  },
  getWishlist(token) {
    return apiRequest('/users/wishlist', { token });
  },
  toggleWishlist(token, destinationId) {
    return apiRequest(`/users/wishlist/${destinationId}`, { method: 'POST', token });
  },
};

export const tripApi = {
  list(token) {
    return apiRequest('/trips', { token });
  },
  create(token, payload) {
    return apiRequest('/trips', { method: 'POST', token, body: payload });
  },
  get(token, id) {
    return apiRequest(`/trips/${id}`, { token });
  },
  getShared(shareToken) {
    return apiRequest(`/trips/shared/${encodeURIComponent(shareToken)}`);
  },
  update(token, id, payload) {
    return apiRequest(`/trips/${id}`, { method: 'PATCH', token, body: payload });
  },
  toggleShare(token, id, isPublic) {
    return apiRequest(`/trips/${id}/share`, {
      method: 'POST',
      token,
      body: { isPublic },
    });
  },
  addExpense(token, tripId, payload) {
    return apiRequest(`/trips/${tripId}/expenses`, {
      method: 'POST',
      token,
      body: payload,
    });
  },
  deleteExpense(token, tripId, expenseId) {
    return apiRequest(`/trips/${tripId}/expenses/${expenseId}`, {
      method: 'DELETE',
      token,
    });
  },
  remove(token, id) {
    return apiRequest(`/trips/${id}`, { method: 'DELETE', token });
  },
  addPhoto(token, tripId, payload) {
    return apiRequest(`/trips/${tripId}/photos`, {
      method: 'POST',
      token,
      body: payload,
    });
  },
  deletePhoto(token, tripId, photoId) {
    return apiRequest(`/trips/${tripId}/photos/${photoId}`, {
      method: 'DELETE',
      token,
    });
  },
};

export const reviewApi = {
  list({ destinationId, stayId }) {
    const qs = new URLSearchParams();
    if (destinationId) qs.set('destinationId', destinationId);
    if (stayId) qs.set('stayId', stayId);
    return apiRequest(`/reviews?${qs.toString()}`);
  },
  create(token, payload) {
    return apiRequest('/reviews', { method: 'POST', token, body: payload });
  },
  remove(token, id) {
    return apiRequest(`/reviews/${id}`, { method: 'DELETE', token });
  },
};

export const bookingApi = {
  config() {
    return apiRequest('/bookings/config');
  },
  list(token) {
    return apiRequest('/bookings', { token });
  },
  createOrder(token, tripId) {
    return apiRequest('/bookings/create-order', {
      method: 'POST',
      token,
      body: { tripId },
    });
  },
  verify(token, payload) {
    return apiRequest('/bookings/verify', {
      method: 'POST',
      token,
      body: payload,
    });
  },
};

export const adminApi = {
  overview(token) {
    return apiRequest('/admin/overview', { token });
  },
  createDestination(token, payload) {
    return apiRequest('/admin/destinations', { method: 'POST', token, body: payload });
  },
  deleteDestination(token, id) {
    return apiRequest(`/admin/destinations/${id}`, { method: 'DELETE', token });
  },
  createStay(token, payload) {
    return apiRequest('/admin/stays', { method: 'POST', token, body: payload });
  },
  deleteStay(token, id) {
    return apiRequest(`/admin/stays/${id}`, { method: 'DELETE', token });
  },
  createTransport(token, payload) {
    return apiRequest('/admin/transports', { method: 'POST', token, body: payload });
  },
  deleteTransport(token, id) {
    return apiRequest(`/admin/transports/${id}`, { method: 'DELETE', token });
  },
  createSpot(token, payload) {
    return apiRequest('/admin/spots', { method: 'POST', token, body: payload });
  },
  deleteSpot(token, id) {
    return apiRequest(`/admin/spots/${id}`, { method: 'DELETE', token });
  },
};

export const aiApi = {
  status() {
    return apiRequest('/ai/status');
  },
  chat(payload, token) {
    return apiRequest('/ai/chat', {
      method: 'POST',
      body: payload,
      ...(token ? { token } : {}),
    });
  },
};

export const uploadApi = {
  status() {
    return apiRequest('/uploads/status');
  },
  presign(token, payload) {
    return apiRequest('/uploads/presign', {
      method: 'POST',
      token,
      body: payload,
    });
  },
};
