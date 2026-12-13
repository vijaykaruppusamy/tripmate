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
