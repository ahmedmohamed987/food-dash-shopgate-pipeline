import { test, expect } from '@playwright/test';
import { requireEnv } from '../support/env';

test.beforeAll(() => {
  requireEnv('DEMO_TOKEN');
});

let createdOrderId: number | undefined;

test.afterEach(async ({ request }) => {
  if (!createdOrderId) return;
  await request.delete(`/api/orders/${createdOrderId}`, {
    headers: { 'x-demo-token': requireEnv('DEMO_TOKEN') },
  });
  createdOrderId = undefined;
});

test('shows the live menu and starts with an empty basket', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'FoodDash' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Today\u2019s menu' })).toBeVisible();
  await expect(page.getByTestId('add-burger')).toBeVisible();
  await expect(page.getByText('Your basket is empty.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Place demo order' })).toBeDisabled();
});

test('calculates the delivery fee below the free-delivery threshold', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('add-fries').click();
  await expect(page.locator('#subtotal')).toHaveText('35');
  await expect(page.locator('#delivery-fee')).toHaveText('25');
  await expect(page.locator('#total')).toHaveText('60');
});

test('applies free delivery once the basket reaches 200 EGP', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('add-burger').click();
  await page.getByTestId('add-pizza').click();
  await expect(page.locator('#subtotal')).toHaveText('220');
  await expect(page.locator('#delivery-fee')).toHaveText('0');
});

test('applies a valid coupon and gives a useful message for an invalid code', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('add-burger').click();
  await page.getByLabel('Have a coupon?').fill('save10');
  await page.locator('#coupon-form button[type="submit"]').click();
  await expect(page.getByRole('status').filter({ hasText: 'SAVE10 applied' })).toBeVisible();
  await expect(page.locator('#total')).toHaveText('135');
  await page.getByLabel('Have a coupon?').fill('NOTREAL');
  await page.locator('#coupon-form button[type="submit"]').click();
  await expect(page.getByRole('status').filter({ hasText: 'not valid' })).toBeVisible();
});

test('places a demo order and confirms that no payment was made', async ({ page }) => {
  const orderResponse = page.waitForResponse((response) => response.url().endsWith('/api/orders') && response.request().method() === 'POST');
  await page.goto('/');
  await page.getByTestId('add-burger').click();
  await page.getByRole('button', { name: 'Place demo order' }).click();
  const response = await orderResponse;
  expect(response.status()).toBe(201);
  const order = await response.json();
  createdOrderId = order.id;
  expect(order).toMatchObject({ subtotal: 120, discount: 0, deliveryFee: 25, total: 145, paymentMode: 'demo' });
  await expect(page.getByRole('status').filter({ hasText: 'No payment was made' })).toBeVisible();
  await expect(page.locator('#cart-count')).toHaveText('0');
});