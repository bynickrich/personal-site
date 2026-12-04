/*
 * Theme and motion preferences for the dock's Settings popover.
 *
 * Theme (Modern Web Guidance "dark-mode-toggle", three states in a settings
 * surface): "system" stores nothing and leaves <meta name="color-scheme"> at
 * `light dark`; "light" or "dark" are stored literally. global.css maps the
 * <meta> onto `color-scheme`, so light-dark() follows it.
 *
 * Motion: a two-state switch over the same kind of tri-state model. The only
 * override stored is the opposite of the system preference; matching the system
 * clears it. <html data-motion> carries the override and global.css combines it
 * with prefers-reduced-motion into --motion, which motion rules query.
 *
 * The pre-paint script in app.html applies both stored values before first paint.
 */
export type Theme = 'light' | 'dark' | 'system';
type Motion = 'reduce' | 'full';

const THEME_KEY = 'color-scheme';
const MOTION_KEY = 'motion';

const read = (key: string): string | null => {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
};

const write = (key: string, value: string | null): void => {
	try {
		if (value) localStorage.setItem(key, value);
		else localStorage.removeItem(key);
	} catch {
		/* Storage blocked: the choice still holds for this page view. */
	}
};

const toTheme = (stored: string | null): Theme =>
	stored === 'light' || stored === 'dark' ? stored : 'system';

const toMotion = (stored: string | null): Motion | null =>
	stored === 'reduce' || stored === 'full' ? stored : null;

class Settings {
	theme = $state<Theme>('system');
	/** The system's scheme, so "Auto" can say what it currently resolves to. */
	systemTheme = $state<'light' | 'dark'>('dark');
	#motionOverride = $state<Motion | null>(null);
	#systemReduce = $state(false);

	/** Whether motion is reduced: the stored override, else the system preference. */
	reduceMotion = $derived(
		(this.#motionOverride ?? (this.#systemReduce ? 'reduce' : 'full')) === 'reduce'
	);

	/** Read stored values and follow the system and other tabs. Returns a cleanup. */
	sync(): () => void {
		const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
		const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		const onDark = (): void => {
			this.systemTheme = darkQuery.matches ? 'dark' : 'light';
		};
		const onMotion = (): void => {
			this.#systemReduce = motionQuery.matches;
		};
		const onStorage = (event: StorageEvent): void => {
			if (event.key === THEME_KEY || event.key === null) this.#applyTheme(toTheme(read(THEME_KEY)));
			if (event.key === MOTION_KEY || event.key === null)
				this.#applyMotion(toMotion(read(MOTION_KEY)));
		};

		onDark();
		onMotion();
		this.#applyTheme(toTheme(read(THEME_KEY)));
		this.#applyMotion(toMotion(read(MOTION_KEY)));
		darkQuery.addEventListener('change', onDark);
		motionQuery.addEventListener('change', onMotion);
		window.addEventListener('storage', onStorage);
		return () => {
			darkQuery.removeEventListener('change', onDark);
			motionQuery.removeEventListener('change', onMotion);
			window.removeEventListener('storage', onStorage);
		};
	}

	setTheme(theme: Theme): void {
		write(THEME_KEY, theme === 'system' ? null : theme);
		this.#applyTheme(theme);
	}

	setReduceMotion(reduce: boolean): void {
		const target: Motion = reduce ? 'reduce' : 'full';
		const system: Motion = this.#systemReduce ? 'reduce' : 'full';
		/* Matching the system means undoing the override, so clear it rather than pin it. */
		const override = target === system ? null : target;
		write(MOTION_KEY, override);
		this.#applyMotion(override);
	}

	#applyTheme(theme: Theme): void {
		this.theme = theme;
		const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
		if (meta) meta.content = theme === 'system' ? 'light dark' : theme;
	}

	#applyMotion(override: Motion | null): void {
		this.#motionOverride = override;
		if (override) document.documentElement.dataset.motion = override;
		else delete document.documentElement.dataset.motion;
	}
}

export const settings = new Settings();
