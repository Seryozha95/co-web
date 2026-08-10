import type { SessionUser } from '$lib/schemas/user';
import type { DemoSentry } from './lib/client/sentry-global';

declare global {
	namespace App {
		interface Locals {
			user: SessionUser | null;
		}
		interface Error {
			message: string;
			code?: string;
		}
	}

	interface Window {
		__demoSentry?: DemoSentry;
	}
}

export {};
