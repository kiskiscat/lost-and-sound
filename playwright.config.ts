import { defineConfig } from '@playwright/test';
const baseURL = 'http://127.0.0.1:5324';
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  projects: [
    { name: 'desktop' },
    {
      name: 'mobile',
      use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
    },
  ],
  use: { baseURL, viewport: { width: 1100, height: 820 }, reducedMotion: 'reduce' },
  webServer: {
    command: 'pnpm dev',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120000,
    env: { DATABASE_URL: 'file:./e2e.db' },
  },
});
