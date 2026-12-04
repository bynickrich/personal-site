import { settings } from '#lib/components/dock/settings.svelte.js';

/** Sector times in seconds; the lap is their sum (1:18.734). */
export const SECTOR_TIMES = [24.912, 31.207, 22.615] as const;
/** Where each sector ends on the lap clock. */
const SECTOR_ENDS = SECTOR_TIMES.map((_, i) =>
	SECTOR_TIMES.slice(0, i + 1).reduce((sum, time) => sum + time, 0)
);
const LAP = SECTOR_ENDS[SECTOR_ENDS.length - 1] ?? 0;
const REPLAY_MS = 2400;
/** The sector flash's length (sector-flash in LapCard), so the last one plays out. */
export const FLASH_MS = 900;

/** m:ss.mmm */
export const formatLap = (seconds: number): string => {
	const minutes = Math.floor(seconds / 60);
	const rest = (seconds - minutes * 60).toFixed(3).padStart(6, '0');
	return `${minutes}:${rest}`;
};

/**
 * Replays the lap on hover: the clock runs from zero to the lap time, and each
 * sector flashes (purple, then green) as the clock passes it. `replaying` holds
 * for one flash after the clock stops, so the final sector (which completes on
 * the last frame) gets its flash too.
 */
export class LapReplay {
	clock = $state(LAP);
	/** Sectors completed in the current replay; all of them at rest. */
	done = $state<number>(SECTOR_TIMES.length);
	replaying = $state(false);

	#frame = 0;
	#tail = 0;

	run(): void {
		if (settings.reduceMotion || this.replaying) return;
		const started = performance.now();
		this.replaying = true;
		this.done = 0;

		const tick = (now: number): void => {
			const progress = Math.min((now - started) / REPLAY_MS, 1);
			this.clock = progress * LAP;
			this.done = SECTOR_ENDS.filter((end) => this.clock >= end - 1e-6).length;
			if (progress < 1) this.#frame = requestAnimationFrame(tick);
			else this.#tail = window.setTimeout(() => (this.replaying = false), FLASH_MS);
		};
		this.#frame = requestAnimationFrame(tick);
	}

	/** Cancel the replay's frame and tail without touching state (for teardown). */
	dispose(): void {
		cancelAnimationFrame(this.#frame);
		clearTimeout(this.#tail);
	}

	stop(): void {
		this.dispose();
		this.clock = LAP;
		this.done = SECTOR_TIMES.length;
		this.replaying = false;
	}
}
