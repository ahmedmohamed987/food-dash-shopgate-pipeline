import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = Boolean(process.env.CI);
const baseURL = process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || 3000}`;

export default defineConfig({
  testDir: './tests',
  // Fail CI if a focused test (test.only) is accidentally committed.
  forbidOnly: isCI,
  // One retry in CI preserves a trace from the first failure without hiding real failures.
  retries: isCI ? 1 : 0,
  // Two workers keep CI feedback bounded on a shared runner; local runs use Playwright's default.
  workers: isCI ? 2 : undefined,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    // Capture a trace on the first retry so failures can be diagnosed from artifacts.
    trace: 'on-first-retry',
    // Screenshots/video are kept only for failures to limit artifact size.
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'ui',
      testMatch: '**/ui/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run start',
    url: `${baseURL}/api/health`,
    reuseExistingServer: !isCI,
    // 30s is enough for the local Express app to bind on a cold runner.
    timeout: 30_000,
  },
});
