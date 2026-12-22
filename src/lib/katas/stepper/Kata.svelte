<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';

	import type { KataProps } from '../index';
	import { count } from './state.svelte';

	let { live, paused = false }: KataProps = $props();

	const duration = $derived(prefersReducedMotion.current ? 0 : 160);
	const text = $derived(String(count.value).padStart(2, '0'));
	const digits = $derived([
		{ place: 'tens', digit: text[0] },
		{ place: 'ones', digit: text[1] }
	]);

	// Only the real stepper starts the roll, and only once it has come into view.
	let visible = $state(false);
	const watch = (node: HTMLElement) => {
		if (!live) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				visible = entry.intersectionRatio >= 0.5;
			},
			{ threshold: 0.5 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	};
	// Both digits roll together, 00 11 22 to 99. Any press takes over.
	const rolling = $derived(
		live && !paused && !prefersReducedMotion.current && count.running && count.value < count.max
	);
	const roll = () => {
		if (!visible || !rolling) return;
		const wait = count.value === 0 ? 500 : 190 + 190 * (count.value / count.max) ** 3;
		const timer = setTimeout(() => (count.value = Math.min(count.value + 11, count.max)), wait);
		return () => clearTimeout(timer);
	};

	// Same keys as kata 9, but only while a button has focus, so arrows still scroll the page.
	const onkeydown = (event: KeyboardEvent): void => {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key === 'ArrowUp') count.step(1);
		else if (event.key === 'ArrowDown') count.step(-1);
		else if (event.key.toLowerCase() === 'r') count.reset();
		else return;
		event.preventDefault();
	};
</script>

<div class="stepper" role="group" aria-label="Kata 9, a stepper" {@attach watch} {@attach roll}>
	<div class="readout" aria-hidden="true">
		{#each digits as { place, digit } (place)}
			<span class="cell">
				{#key digit}
					<span
						class="digit"
						in:fly={{ y: `${count.direction * 100}%`, opacity: 1, duration, easing: cubicOut }}
						out:fly={{ y: `${count.direction * -100}%`, opacity: 1, duration, easing: cubicOut }}
					>
						{digit}
					</span>
				{/key}
			</span>
		{/each}
	</div>
	{#if live}<output class="spoken" aria-live={visible ? 'polite' : 'off'}>
			{rolling ? '' : count.value}
		</output>{/if}
	<div class="buttons">
		<button
			{onkeydown}
			onclick={() => count.step(-1)}
			aria-disabled={count.value <= 0}
			aria-label="Decrease"
		>
			−
		</button>
		<button
			{onkeydown}
			onclick={() => count.step(1)}
			aria-disabled={count.value >= count.max}
			aria-label="Increase"
		>
			+
		</button>
	</div>
</div>

<style>
	.stepper {
		display: flex;
		height: 100%;
		min-height: 0;
		flex: 1;
		flex-direction: column;
	}
	.readout {
		display: flex;
		flex: 1;
		min-height: 0;
		align-items: center;
		justify-content: center;
		font-family: 'Departure Mono', monospace;
		font-size: min(64cqw, 70cqh);
		line-height: 1;
	}
	.cell {
		position: relative;
		width: 0.64em;
		height: 1em;
		overflow: hidden;
	}
	.digit {
		position: absolute;
		inset: 0;
		text-align: center;
	}
	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.buttons {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}
	button {
		height: max(2.5rem, 18cqh);
		background: var(--key, var(--ink));
		color: var(--paper);
		font-size: 1.75rem;
		font-weight: 700;
		cursor: pointer;
		touch-action: manipulation;
		transition: transform 160ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	button:active:not([aria-disabled='true']) {
		transform: translateY(4px);
		transition-duration: 40ms;
	}
	button[aria-disabled='true'] {
		opacity: 0.35;
		cursor: default;
	}
	button:focus-visible {
		outline: 3px solid var(--ember);
		outline-offset: 2px;
	}
</style>
