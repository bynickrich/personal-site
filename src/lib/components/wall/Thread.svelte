<script lang="ts" module>
	/** Nick's own messages from 21 December 2026, spelling included. […] marks a cut. */
	const BEATS = [
		{
			said: 'Ehhh not feeling any of the concepts the visuals feel off honestly.',
			then: 'The first concepts went in the bin. It went off to research.'
		},
		{
			said: 'B might make more sense if the dock is removed and takes heavy inspo from Windows Metro UI',
			then: 'It had recommended A. Live tiles came from pushing on B instead.'
		},
		{
			said: 'the main point is we are controlling where the viewers eye is going',
			then: 'So only one tile moves at a time.'
		},
		{
			said: 'lets made a code demo of this setup so we can see how that animations feel',
			then: 'You can’t judge motion from a still, so we left Figma for the browser.'
		},
		{
			said: 'When its counting up the smaller digits get turned into mush its counting so fast lol',
			then: 'Now both digits roll together, and each number lands before the next.'
		}
	] as const;
	// Shared by the tile and its copies in the bend.
	let at = $state(0);
</script>

<script lang="ts">
	const beat = $derived(BEATS[at]);
	const last = $derived(at === BEATS.length - 1);
</script>

<div class="thread">
	<p class="count"><span>How this wall happened</span><span>{at + 1} of {BEATS.length}</span></p>
	<div class="said" aria-live="polite">
		{#key at}
			<blockquote>{beat.said}</blockquote>
			<p class="then">{beat.then}</p>
		{/key}
	</div>
	<button onclick={() => (at = last ? 0 : at + 1)}>
		<span>{last ? 'From the top' : 'What I said next'}</span><span>{last ? '←' : '→'}</span>
	</button>
</div>

<style>
	.thread {
		display: flex;
		height: 100%;
		flex-direction: column;
	}
	.count,
	button {
		display: flex;
		justify-content: space-between;
		font-weight: 480;
	}
	.thread p.count {
		max-width: none;
		text-transform: uppercase;
		font:
			clamp(0.75rem, 3.3cqw, 1rem) / 1.2 'Departure Mono',
			monospace;
	}
	.said {
		display: flex;
		min-height: 0;
		flex: 1;
		flex-direction: column;
		justify-content: center;
		overflow: clip;
	}
	blockquote {
		margin: 0;
		font-size: clamp(1.125rem, min(7.3cqw, 9.5cqh), 3.75rem);
		font-weight: 350;
		letter-spacing: -0.04em;
		line-height: 1.08;
		text-wrap: balance;
	}
	.thread p.then {
		margin-top: min(1.25rem, 4cqh);
		font-size: clamp(0.9375rem, 4.75cqh, 1.4rem);
		line-height: 1.35;
	}
	button {
		margin: 0 calc(var(--pad) * -1) calc(var(--pad) * -1);
		padding: 1rem var(--pad);
		background: var(--ink);
		color: var(--paper);
		cursor: pointer;
	}
	button:focus-visible {
		outline: 3px solid var(--paper);
		outline-offset: -6px;
	}
	@media (prefers-reduced-motion: no-preference) {
		blockquote,
		.then {
			animation: arrive 420ms cubic-bezier(0.1, 0.9, 0.2, 1) backwards;
		}
		.then {
			animation-delay: 90ms;
		}
	}
	@keyframes arrive {
		from {
			opacity: 0;
			translate: 48px 0;
		}
	}
</style>
