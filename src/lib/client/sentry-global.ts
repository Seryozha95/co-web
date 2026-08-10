/** Minimal browser SDK surface shared between hooks and app reporters. */
export type DemoSentry = {
	withScope: (cb: (scope: { setTag: (key: string, value: string) => void }) => void) => void;
	captureException: (error: Error) => void;
	captureMessage: (message: string) => void;
};

declare global {
	interface Window {
		__demoSentry?: DemoSentry;
	}
}

export {};
