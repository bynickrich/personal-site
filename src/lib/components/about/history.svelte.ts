import { SvelteSet } from 'svelte/reactivity';

/* Hover intent: sweeping the pointer down the list doesn't open every row. */
const HOVER_DELAY_MS = 140;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `YYYY-MM`. */
type YearMonth = `${number}-${number}`;

const parse = (value: YearMonth): [number, number] => {
	const [year, month] = value.split('-').map(Number);
	return [year, month];
};

const label = ([year, month]: [number, number]): string => `${MONTHS[month - 1]} ${year}`;

/**
 * "Jul 2023 — Sep 2024 · 1 yr 3 mos", counted like LinkedIn: both end months
 * included. Without an end it runs to the current month ("Present").
 */
export const formatSpan = (start: YearMonth, end?: YearMonth, now = new Date()): string => {
	const from = parse(start);
	const to: [number, number] = end ? parse(end) : [now.getFullYear(), now.getMonth() + 1];
	const months = (to[0] - from[0]) * 12 + (to[1] - from[1]) + 1;
	const years = Math.floor(months / 12);
	const rest = months % 12;
	const length = [
		years && `${years} yr${years > 1 ? 's' : ''}`,
		rest && `${rest} mo${rest > 1 ? 's' : ''}`
	]
		.filter(Boolean)
		.join(' ');
	return `${label(from)} — ${end ? label(to) : 'Present'} · ${length}`;
};

/**
 * Which history rows are open. A row opens while a mouse rests on it, and a
 * click or tap pins it open (or unpins it, which also keeps hover from
 * reopening it until the pointer leaves). Keyboard users toggle with the button.
 */
export class History {
	#pinned = new SvelteSet<string>();
	#hovered = $state<string | null>(null);
	#suppressed = $state<string | null>(null);
	#timer = 0;

	isOpen(id: string): boolean {
		return this.#pinned.has(id) || (this.#hovered === id && this.#suppressed !== id);
	}

	isPinned(id: string): boolean {
		return this.#pinned.has(id);
	}

	toggle(id: string): void {
		if (this.#pinned.has(id)) {
			this.#pinned.delete(id);
			this.#suppressed = id;
		} else {
			this.#pinned.add(id);
		}
	}

	enter(id: string, event: PointerEvent): void {
		if (event.pointerType !== 'mouse') return;
		clearTimeout(this.#timer);
		this.#timer = window.setTimeout(() => (this.#hovered = id), HOVER_DELAY_MS);
	}

	leave(id: string): void {
		clearTimeout(this.#timer);
		if (this.#hovered === id) this.#hovered = null;
		if (this.#suppressed === id) this.#suppressed = null;
	}

	/** Cancel a pending hover without touching state (for teardown). */
	dispose(): void {
		clearTimeout(this.#timer);
	}
}
