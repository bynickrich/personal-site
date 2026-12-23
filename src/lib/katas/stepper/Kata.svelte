<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';

	import type { KataProps } from '../index';
	import Dial from './Dial.svelte';
	import { count } from './state.svelte';

	let { live }: KataProps = $props();

	const duration = $derived(prefersReducedMotion.current ? 0 : 160);
	const text = $derived(String(count.value).padStart(2, '0'));
	const digits = $derived([
		{ place: 'tens', digit: text[0] },
		{ place: 'ones', digit: text[1] }
	]);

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

<div class="stepper" role="group" aria-label="Kata 9, a stepper">
	<span class="title" aria-hidden="true">Stepper</span>
	<div class="instrument">
		<Dial />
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
		{#if live}<output class="spoken">
				{count.running && count.value < count.max ? '' : count.value}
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
</div>

<style>
	.stepper {
		display: flex;
		height: 100%;
		min-height: 0;
		flex: 1;
		flex-direction: column;
	}
	.title {
		display: none;
	}
	@container (min-height: 27rem) and (max-aspect-ratio: 11/10) {
		.title {
			display: block;
			margin-left: -0.05em;
			font-size: min(28cqw, 20cqh);
			font-weight: 730;
			line-height: 1;
			letter-spacing: -0.055em;
		}
	}
	.instrument {
		position: relative;
		flex: 1;
		min-height: 0;
		container-type: size;
	}
	.readout {
		position: absolute;
		top: calc(50% + 15.5cqmin);
		left: 50%;
		translate: -50% -50%;
		display: flex;
		font-family: 'Departure Mono', monospace;
		font-size: 14cqmin;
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
		position: absolute;
		inset: auto 0 0;
		display: flex;
		justify-content: space-between;
	}
	button {
		width: clamp(2.75rem, 14cqmin, 4rem);
		aspect-ratio: 1;
		border: 1px solid currentColor;
		color: inherit;
		font-size: 1.75rem;
		line-height: 1;
		cursor: pointer;
		touch-action: manipulation;
	}
	button:where(:hover, :active):not([aria-disabled='true']) {
		background: var(--paper);
		color: var(--ink);
	}
	button[aria-disabled='true'] {
		opacity: 0.46;
		cursor: default;
	}
	button:focus-visible {
		outline: 3px solid var(--ember);
		outline-offset: 2px;
	}
</style>
