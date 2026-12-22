class Count {
	value = $state(0);
	direction = $state<1 | -1>(1);
	/** Counting itself up to the top. Any press takes over. */
	running = $state(true);

	readonly max = 99;

	step(by: 1 | -1): void {
		this.running = false;
		if (this.value + by < 0 || this.value + by > this.max) return;
		this.direction = by;
		this.value += by;
	}
	reset(): void {
		this.running = false;
		this.direction = -1;
		this.value = 0;
	}
	replay(): void {
		this.direction = 1;
		this.value = 0;
		this.running = true;
	}
}

export const count = new Count();
