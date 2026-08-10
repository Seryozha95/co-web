import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: 'e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: 'list',
	expect: {
		toHaveScreenshot: {
			// Header clip + tolerance absorbs small OS font raster differences in CI.
			maxDiffPixelRatio: 0.08,
			animations: 'disabled'
		}
	},
	// One baseline per project (CI linux + local mac share the same name; header clip stays close).
	snapshotPathTemplate: '{testDir}/{testFilePath}-snapshots/{arg}-{projectName}{ext}',
	use: {
		baseURL: 'http://127.0.0.1:4173',
		trace: 'on-first-retry'
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	...(process.env.PW_NO_WEBSERVER
		? {}
		: {
				webServer: {
					command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4173',
					port: 4173,
					reuseExistingServer: !process.env.CI,
					timeout: 180_000
				}
			}),
	testMatch: '**/*.e2e.ts'
});
