export const THEME = {
	Light: 'light',
	Dark: 'dark'
} as const;

export type Theme = (typeof THEME)[keyof typeof THEME];

export function isTheme(value: string | null | undefined): value is Theme {
	return value === THEME.Light || value === THEME.Dark;
}

export function resolveTheme(stored: string | null | undefined, prefersDark: boolean): Theme {
	if (isTheme(stored)) return stored;
	return prefersDark ? THEME.Dark : THEME.Light;
}
