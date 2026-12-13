import { defineConfig } from "@playwright/test";

const target = process.env.HARU_AUDIT_URL;
const local = "http://127.0.0.1:4176/Node-Configurator";

export default defineConfig({
  testDir: "./e2e/legibility",
  outputDir: "./e2e/.results/legibility",
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [
    ["list"],
    ["json", { outputFile: "e2e/.results/legibility/report.json" }],
  ],
  use: {
    baseURL: target ?? local,
    viewport: { width: 1918, height: 892 },
    colorScheme: "dark",
    channel: process.env.HARU_TEST_BROWSER_CHANNEL,
    headless: true,
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: target
    ? undefined
    : {
        command:
          "pnpm --filter ./apps/web exec vite preview --host 127.0.0.1 --port 4176 --strictPort",
        url: `${local}/`,
        reuseExistingServer: !process.env.CI,
        env: { VITE_GITHUB_PAGES: "true" },
      },
});
