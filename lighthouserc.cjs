module.exports = {
	ci: {
		collect: {
			startServerCommand: 'npm run preview -- --host 127.0.0.1 --port 4173',
			startServerReadyPattern: 'Local',
			url: [
				'http://127.0.0.1:4173/en',
				'http://127.0.0.1:4173/en/blog/streaming-ssr-in-plain-english'
			],
			numberOfRuns: 1,
			settings: {
				preset: 'desktop'
			}
		},
		assert: {
			assertions: {
				// Public routes only in CI (dashboard needs auth storageState).
				'categories:performance': ['warn', { minScore: 0.9 }],
				'categories:accessibility': ['error', { minScore: 0.95 }],
				'categories:best-practices': ['warn', { minScore: 0.9 }],
				'categories:seo': ['error', { minScore: 0.95 }]
			}
		},
		upload: {
			target: 'temporary-public-storage'
		}
	}
};
