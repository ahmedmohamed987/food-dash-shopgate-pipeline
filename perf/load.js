import http from 'k6/http';
import { check, sleep } from 'k6';

const baseURL = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');

// Bounded load profile: 10 VUs for 1 minute (main/dispatch only, not PR).
export const options = {
  vus: 10,
  duration: '1m',
  thresholds: {
    // Same agreed gates as smoke; this profile only increases bounded load.
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    'http_req_duration{endpoint:health}': ['p(95)<500'],
    'http_req_duration{endpoint:catalog}': ['p(95)<500'],
  },
};

export default function () {
  const health = http.get(`${baseURL}/api/health`, { tags: { endpoint: 'health' } });
  check(health, { 'health answers': (response) => response.status === 200 }, { endpoint: 'health' });
  const catalog = http.get(`${baseURL}/api/products`, { tags: { endpoint: 'catalog' } });
  check(catalog, {
    'catalog answers': (response) => response.status === 200,
    'catalog is non-empty': (response) => Array.isArray(response.json()) && response.json().length > 0,
  }, { endpoint: 'catalog' });
  // Paces each VU to ~1 iteration/second.
  sleep(1);
}
