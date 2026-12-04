/**
 * Runs timed steps that a newer run (or `cancel`) can interrupt: each `wait`
 * resolves to false once its run is stale, so a sequence reads top to bottom:
 *
 *   const run = sequence.start();
 *   if (!(await run.wait(300))) return;
 */
export class Sequence {
	#id = 0;
	#timers = new Set<number>();

	start(): { wait: (ms: number) => Promise<boolean>; live: () => boolean } {
		this.cancel();
		const id = this.#id;
		const live = (): boolean => id === this.#id;
		const wait = (ms: number): Promise<boolean> =>
			new Promise((resolve) => {
				const timer = window.setTimeout(() => {
					this.#timers.delete(timer);
					resolve(live());
				}, ms);
				this.#timers.add(timer);
			});
		return { wait, live };
	}

	cancel(): void {
		this.#id++;
		for (const timer of this.#timers) clearTimeout(timer);
		this.#timers.clear();
	}
}
