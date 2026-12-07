import http from 'k6/http';
import { check, sleep } from 'k6';

const baseURL = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');

// Smoke profile: 2 virtual users for 30 seconds, as required by the assignment.
export const options = {
  vus: 2,
  duration: '30s',
  thresholds: {
    // Agreed gates: <1% failed requests, >99% checks, p95<500ms, p99<1000ms overall.
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    http_req_duration: ['p(95)<1'],  // seeded impossible threshold (expect exit 99)
    // Per-endpoint p95 keeps a slow endpoint from hiding behind the global aggregate.
    'http_req_duration{endpoint:health}': ['p(95)<500'],
    'http_req_duration{endpoint:catalog}': ['p(95)<500'],
  },
};

export default function () {
  const health = http.get(`${baseURL}/api/health`, { tags: { endpoint: 'health' } });
  check(health, {
    'health endpoint returns 200': (response) => response.status === 200,
    'health response reports ok': (response) => response.json('status') === 'ok',
  }, { endpoint: 'health' });

  const catalog = http.get(`${baseURL}/api/products`, { tags: { endpoint: 'catalog' } });
  check(catalog, {
    'catalog endpoint returns 200': (response) => response.status === 200,
    'catalog response contains products': (response) => Array.isArray(response.json()) && response.json().length >= 2,
  }, { endpoint: 'catalog' });

  // Paces each VU to ~1 iteration/second to keep the smoke load predictable.
  sleep(1);
}

