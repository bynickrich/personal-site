import { settings } from '#lib/components/dock/settings.svelte.js';

import { Sequence } from '../sequence';

/**
 * The current role's end year: on hover it ticks up from the start year to the
 * present, then lands on "Now".
 */
export class YearTicker {
	end = $state('Now');

	#start: number;
	#sequence = new Sequence();

	constructor(start: number) {
		this.#start = start;
	}

	async run(): Promise<void> {
		if (settings.reduceMotion) return;
		const run = this.#sequence.start();
		const thisYear = new Date().getFullYear();
		for (let year = this.#start; year <= thisYear; year++) {
			this.end = String(year);
			if (!(await run.wait(110))) return;
		}
		this.end = 'Now';
	}

	stop(): void {
		this.dispose();
		this.end = 'Now';
	}

	/** Cancel pending ticks without touching state (for teardown). */
	dispose(): void {
		this.#sequence.cancel();
	}
}
