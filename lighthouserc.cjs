const { editorCookieHeader } = require('./lighthouse/session-cookie.cjs');

const base = 'http://127.0.0.1:4173';

/** Shared brief-aligned quality gates. */
const qualityAssertions = {
	'categories:accessibility': ['error', { minScore: 0.95 }],
	'categories:best-practices': ['error', { minScore: 0.95 }],
	'categories:seo': ['error', { minScore: 0.95 }],
	'categories:performance': ['error', { minScore: 0.95 }],
	'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }]
};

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
			numberOfRuns: 3,
			settings: {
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
				extraHeaders: {
					Cookie: editorCookieHeader()
				}
			}
		},
		assert: {
			// Non-overlapping patterns (LHCI merges every matching row).
			assertMatrix: [
				{
					matchingUrlPattern: '.*?/dashboard/.*',
					assertions: {
						...qualityAssertions,
						// Table+auth surface under mobile sim settles ~2.2–2.3s after
						// Sentry deferral / font hosting; keep a tight error floor.
						'largest-contentful-paint': ['error', { maxNumericValue: 2500 }]
					}
				},
				{
					matchingUrlPattern: '.*?/blog/.*',
					assertions: {
						...qualityAssertions,
						'largest-contentful-paint': ['error', { maxNumericValue: 2000 }]
					}
				},
				{
					matchingUrlPattern: 'http://127\\.0\\.0\\.1:4173/(en|de)/?$',
					assertions: {
						...qualityAssertions,
						'largest-contentful-paint': ['error', { maxNumericValue: 2000 }]
					}
				}
			]
		},
		upload: {
			target: 'temporary-public-storage'
		}
	}
};
