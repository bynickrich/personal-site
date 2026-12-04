import { settings } from '#lib/components/dock/settings.svelte.js';

import { Sequence } from '../sequence';

export const SEGMENTS = 12;
/** At rest: 7 charged, the 8th charging. */
const REST = 7;

export type SegmentState = 'full' | 'charging' | 'empty';

/**
 * Halo-style shield meter. Hover drains the segments and refills them left to
 * right; a click counts a 3-2-1 respawn, then recharges to full.
 */
export class Shield {
	level = $state(REST);
	charging = $state(true);
	/** 3, 2, 1 while respawning. */
	countdown = $state<number | null>(null);

	#sequence = new Sequence();
	#busy = false;

	readonly full = $derived(this.level === SEGMENTS);

	segment(index: number): SegmentState {
		if (index < this.level) return 'full';
		return this.charging && index === this.level ? 'charging' : 'empty';
	}

	/** Steps `level` to `target` one segment at a time. */
	async #sweep(run: ReturnType<Sequence['start']>, target: number, ms: number): Promise<boolean> {
		if (settings.reduceMotion) {
			this.level = target;
			return run.live();
		}
		while (this.level !== target) {
			this.level += this.level < target ? 1 : -1;
			if (!(await run.wait(ms))) return false;
		}
		return true;
	}

	async drain(): Promise<void> {
		if (this.#busy || settings.reduceMotion) return;
		this.#busy = true;
		const run = this.#sequence.start();
		this.charging = false;
		if ((await this.#sweep(run, 0, 30)) && (await run.wait(160))) {
			if (await this.#sweep(run, REST, 45)) this.charging = true;
		}
		if (run.live()) this.#busy = false;
	}

	async respawn(): Promise<void> {
		if (this.countdown !== null) return;
		this.#busy = true;
		const run = this.#sequence.start();
		this.charging = false;
		this.level = 0;
		for (const count of [3, 2, 1]) {
			this.countdown = count;
			if (!(await run.wait(1000))) return;
		}
		this.countdown = null;
		if (!(await this.#sweep(run, SEGMENTS, 40))) return;
		if (!(await run.wait(1400))) return;
		this.level = REST;
		this.charging = true;
		this.#busy = false;
	}

	/** Cancel pending steps without touching state (for teardown). */
	dispose(): void {
		this.#sequence.cancel();
	}
}
