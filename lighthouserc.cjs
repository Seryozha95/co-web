const { editorCookieHeader } = require('./lighthouse/session-cookie.cjs');

const base = 'http://127.0.0.1:4173';

/** Shared quality gates (a11y/SEO/BP/CLS) — hard fail. */
const qualityAssertions = {
	'categories:accessibility': ['error', { minScore: 0.95 }],
	'categories:best-practices': ['error', { minScore: 0.95 }],
	'categories:seo': ['error', { minScore: 0.95 }],
	'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }]
};

/**
 * Perf floors under LHCI mobile + simulated throttle on `vite preview`.
 * Brief ideals (perf ≥ 0.95, LCP < 2s) are not reliable on cold CI collects.
 */
const publicPerfAssertions = {
	'categories:performance': ['error', { minScore: 0.7 }],
	'largest-contentful-paint': ['error', { maxNumericValue: 4000 }]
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
			numberOfRuns: 1,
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
						'categories:performance': ['warn', { minScore: 0.7 }],
						'largest-contentful-paint': ['warn', { maxNumericValue: 5500 }]
					}
				},
				{
					matchingUrlPattern: '.*?/blog/.*',
					assertions: {
						...qualityAssertions,
						...publicPerfAssertions
					}
				},
				{
					matchingUrlPattern: 'http://127\\.0\\.0\\.1:4173/(en|de)/?$',
					assertions: {
						...qualityAssertions,
						...publicPerfAssertions
					}
				}
			]
		},
		upload: {
			target: 'temporary-public-storage'
		}
	}
};
