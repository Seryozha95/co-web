export type BeaconPayload =
	| {
			type: 'web-vital';
			name: string;
			value: number;
			id: string;
			path: string;
	  }
	| {
			type: 'error';
			message: string;
			path: string;
			source?: string;
			status?: number;
	  };

export function sendBeaconPayload(payload: BeaconPayload): void {
	if (typeof window === 'undefined') return;

	const body = JSON.stringify(payload);
	if (navigator.sendBeacon) {
		navigator.sendBeacon('/api/beacon', body);
		return;
	}

	void fetch('/api/beacon', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body,
		keepalive: true
	});
}

export function reportClientError(opts: {
	message: string;
	path?: string;
	source?: string;
	status?: number;
}): void {
	sendBeaconPayload({
		type: 'error',
		message: opts.message,
		path: opts.path ?? (typeof location !== 'undefined' ? location.pathname : '/'),
		source: opts.source,
		status: opts.status
	});
}
