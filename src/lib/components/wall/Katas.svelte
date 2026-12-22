<script lang="ts">
	import Stepper from '#lib/katas/stepper/Kata.svelte';
	import { count } from '#lib/katas/stepper/state.svelte.js';

	import { DONE, KATAS, TOTAL } from './content';

	interface Props {
		live: boolean;
		link: (id: string) => string;
		flying?: string;
	}
	let { live, link, flying }: Props = $props();
</script>

<div class="practice">
	<div class="lead" data-turn="practice">
		<p>Half an hour, one interaction, all in Svelte.</p>
		<div class="progress">
			<span>{DONE} of {TOTAL} complete</span>
			<progress max={TOTAL} value={DONE} aria-label="Katas completed"></progress>
		</div>
	</div>
	<div class="demo" data-turn="demo">
		<div class="sample"><Stepper {live} /></div>
		<div class="caption">
			<span>09 · Stepper</span>
			<button onclick={() => count.replay()}>Replay <span aria-hidden="true">↺</span></button>
		</div>
	</div>
	<ol role="list">
		{#each KATAS as kata (kata.id)}
			<li data-turn="k{kata.number}">
				<a href={link(kata.id)} data-sveltekit-reset="false">
					<span class="num">{String(kata.number).padStart(2, '0')}</span>
					<span style:view-transition-name={live && flying === kata.id ? 'title' : undefined}>
						{kata.name}
					</span>
					{#if kata.number > DONE}<small>In progress</small>{/if}
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M2 12h19m-8-8 8 8-8 8" stroke="currentColor" stroke-width="1.8" fill="none" />
					</svg>
				</a>
			</li>
		{/each}
	</ol>
</div>

<style>
	.practice {
		display: grid;
		height: 100%;
		grid-template: 'lead index' auto 'demo index' minmax(0, 1fr) / 41% 1fr;
		gap: 5cqh 7cqw;
	}
	.lead {
		grid-area: lead;
	}
	p {
		font-size: clamp(1.625rem, min(3.95cqw, 7.8cqh), 4.75rem);
		line-height: 1.05;
		font-weight: 600;
		letter-spacing: -0.045em;
		text-wrap: balance;
	}
	.progress {
		display: flex;
		align-items: center;
		gap: 1.25rem;
		margin-top: 3.3cqh;
		font:
			clamp(0.8125rem, 1.38cqw, 1.125rem) 'Departure Mono',
			monospace;
		color: var(--dim);
	}
	progress {
		flex: 1;
		width: 0;
		height: 0.5rem;
		border: 0;
		background: var(--face);
	}
	progress::-moz-progress-bar {
		background: var(--ember);
	}
	progress::-webkit-progress-bar {
		background: var(--face);
	}
	progress::-webkit-progress-value {
		background: var(--ember);
	}
	.demo {
		grid-area: demo;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		padding: var(--pad);
		gap: var(--pad);
		background: var(--paper);
		color: var(--ink);
	}
	.sample {
		container-type: size;
	}
	a {
		display: flex;
		align-items: center;
		color: inherit;
		text-decoration: none;
		font-weight: 550;
		letter-spacing: -0.025em;
		line-height: 1.2;
	}
	.caption {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-weight: 600;
	}
	button {
		cursor: pointer;
		min-height: 2rem;
	}
	button:hover {
		text-decoration: underline;
	}
	button:focus-visible {
		outline: 2px solid currentColor;
	}
	@media (prefers-reduced-motion: reduce) {
		button {
			display: none;
		}
	}
	a:focus-visible {
		outline: 2px solid var(--ember);
		outline-offset: 2px;
	}
	ol {
		grid-area: index;
		display: flex;
		flex-direction: column;
	}
	li {
		flex: 1;
		border-bottom: 1px solid var(--line);
	}
	li a {
		height: 100%;
		gap: 1em;
		font-size: clamp(1.125rem, min(2.45cqw, 4.45cqh), 2.75rem);
	}
	.num,
	small {
		font:
			clamp(0.875rem, 1.45cqw, 1.375rem) 'Departure Mono',
			monospace;
		color: var(--mute);
	}
	small {
		font-size: max(0.6875rem, 0.62em);
		color: var(--ember);
	}
	svg {
		width: 1.05em;
		margin-left: auto;
	}
	li a:is(:hover, :focus-visible),
	li a:hover .num {
		color: var(--ember);
	}
	@container (width < 40rem) {
		.practice {
			grid-template: 'lead' auto 'demo' minmax(6.75rem, 1fr) 'index' 61% / 1fr;
			gap: 1.8cqh;
		}
		p {
			font-size: min(6.25cqw, 3.3cqh);
		}
		.progress {
			margin-top: 1.5cqh;
		}
		.demo {
			padding: 0.5rem 0.75rem;
			gap: 0.5rem;
			grid-template-rows: 1fr;
		}
		.caption {
			display: none;
		}
		li a {
			font-size: clamp(0.9375rem, min(5cqw, 3.1cqh), 1.5rem);
		}
		.num {
			font-size: 0.85rem;
		}
	}
</style>
