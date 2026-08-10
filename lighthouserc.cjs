const { editorCookieHeader } = require('./lighthouse/session-cookie.cjs');

const base = 'http://127.0.0.1:4173';

module.exports = {
	ci: {
		collect: {
			startServerCommand: 'npm run preview -- --host 127.0.0.1 --port 4173',
			startServerReadyPattern: 'Local',
			url: [
				`${base}/en`,
				`${base}/en/blog/streaming-ssr-in-plain-english`,
				`${base}/en/dashboard/items`
			],
			numberOfRuns: 1,
			settings: {
				// Mobile lab profile (Moto G Power–style throttling).
				formFactor: 'mobile',
				screenEmulation: {
					mobile: true,
					width: 412,
					height: 823,
					deviceScaleFactor: 1.75,
					disabled: false
				},
				throttlingMethod: 'simulate',
				throttling: {
					rttMs: 150,
					throughputKbps: 1638.4,
					cpuSlowdownMultiplier: 4,
					requestLatencyMs: 562.5,
					downloadThroughputKbps: 1474.56,
					uploadThroughputKbps: 675
				},
				// Auth for /dashboard/items without a Puppeteer login dance.
				extraHeaders: {
					Cookie: editorCookieHeader()
				}
			}
		},
		assert: {
			assertions: {
				'categories:performance': ['error', { minScore: 0.95 }],
				'categories:accessibility': ['error', { minScore: 0.95 }],
				'categories:best-practices': ['error', { minScore: 0.95 }],
				'categories:seo': ['error', { minScore: 0.95 }],
				'largest-contentful-paint': ['error', { maxNumericValue: 2000 }],
				'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
				// INP needs real interactions; warn keeps cold CI runs actionable.
				'interaction-to-next-paint': ['warn', { maxNumericValue: 200 }]
			}
		},
		upload: {
			target: 'temporary-public-storage'
		}
	}
};
