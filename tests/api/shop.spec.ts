import { test, expect, type APIRequestContext } from '@playwright/test';
import { requireEnv } from '../support/env';

test.beforeAll(() => {
  requireEnv('DEMO_TOKEN');
});

const createdOrderIds: number[] = [];

async function createOrder(request: APIRequestContext, items = [{ productId: 'burger', quantity: 1 }]) {
  const response = await request.post('/api/orders', { data: { items } });
  expect(response.status()).toBe(201);
  const order = await response.json();
  createdOrderIds.push(order.id);
  return order;
}

test.afterEach(async ({ request }) => {
  const token = requireEnv('DEMO_TOKEN');
  for (const id of createdOrderIds.splice(0)) {
    await request.delete(`/api/orders/${id}`, { headers: { 'x-demo-token': token } });
  }
});

test('health endpoint reports ready', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok' });
});

test('catalog returns the three demo menu items with prices', async ({ request }) => {
  const response = await request.get('/api/products');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual([
    { id: 'burger', name: 'Classic Burger', price: 120 },
    { id: 'fries', name: 'Golden Fries', price: 35 },
    { id: 'pizza', name: 'Margherita Pizza', price: 100 },
  ]);
});

test('creates a synthetic order and calculates delivery at the free-shipping boundary', async ({ request }) => {
  const order = await createOrder(request, [{ productId: 'burger', quantity: 1 }, { productId: 'fries', quantity: 1 }]);
  expect(order).toMatchObject({ subtotal: 155, discount: 0, deliveryFee: 25, total: 180, paymentMode: 'demo' });
});

test('free delivery applies at exactly 200 EGP', async ({ request }) => {
  const order = await createOrder(request, [{ productId: 'pizza', quantity: 2 }]);
  expect(order).toMatchObject({ subtotal: 200, deliveryFee: 0, total: 200 });
});

test('rejects an empty cart and an unknown product', async ({ request }) => {
  const empty = await request.post('/api/orders', { data: { items: [] } });
  expect(empty.status()).toBe(400);
  const unknown = await request.post('/api/orders', { data: { items: [{ productId: 'not-a-product', quantity: 1 }] } });
  expect(unknown.status()).toBe(400);
});

test('validates the synthetic SAVE10 coupon and rejects an unknown coupon', async ({ request }) => {
  const valid = await request.post('/api/coupons/validate', { data: { code: ' save10 ', subtotal: 120 } });
  expect(valid.status()).toBe(200);
  expect(await valid.json()).toEqual({ code: 'SAVE10', discount: 10 });
  const invalid = await request.post('/api/coupons/validate', { data: { code: 'NOPE', subtotal: 120 } });
  expect(invalid.status()).toBe(404);
});

test('cleanup endpoint rejects requests without the token', async ({ request }) => {
  const order = await createOrder(request);
  const response = await request.delete(`/api/orders/${order.id}`);
  expect(response.status()).toBe(401);
});
