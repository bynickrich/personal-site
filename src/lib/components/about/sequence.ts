/**
 * Runs timed steps that a newer run (or `cancel`) can interrupt: each `wait`
 * resolves to false once its run is stale (at once, if cancelled while
 * waiting), so a sequence reads top to bottom:
 *
 *   const run = sequence.start();
 *   if (!(await run.wait(300))) return;
 */
export class Sequence {
	#id = 0;
	/** Pending waits: each timer and the resolver it settles. */
	#pending = new Map<number, (live: boolean) => void>();

	start(): { wait: (ms: number) => Promise<boolean>; live: () => boolean } {
		this.cancel();
		const id = this.#id;
		const live = (): boolean => id === this.#id;
		const wait = (ms: number): Promise<boolean> =>
			new Promise((resolve) => {
				const timer = window.setTimeout(() => {
					this.#pending.delete(timer);
					resolve(live());
				}, ms);
				this.#pending.set(timer, resolve);
			});
		return { wait, live };
	}

	cancel(): void {
		this.#id++;
		for (const [timer, resolve] of this.#pending) {
			clearTimeout(timer);
			resolve(false);
		}
		this.#pending.clear();
	}
}
