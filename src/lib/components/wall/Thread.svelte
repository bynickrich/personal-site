<script lang="ts" module>
	/** Nick's messages from 21 December 2026, spelling included. */
	const BEATS = [
		{
			title: 'First concepts',
			said: 'Ehhh not feeling any of the concepts the visuals feel off honestly.',
			then: 'I scrapped the first round and sent the AI back to look for better references.'
		},
		{
			title: 'Finding Metro',
			said: 'B might make more sense if the dock is removed and takes heavy inspo from Windows Metro UI',
			then: 'The AI picked A. I saw something in B. Dropping the dock made room for a panorama.'
		},
		{
			title: 'Where to look',
			said: 'the main point is we are controlling where the viewers eye is going',
			then: 'I wanted one moving part to catch your eye. That meant the others had to hold still.'
		},
		{
			title: 'Testing motion',
			said: 'lets made a code demo of this setup so we can see how that animations feel',
			then: 'I took the design out of Figma. I needed to feel the timing in a browser.'
		},
		{
			title: 'Rolling digits',
			said: 'When its counting up the smaller digits get turned into mush its counting so fast lol',
			then: 'I slowed the stepper down. Both digits now roll together and settle before the next count.'
		}
	] as const;

	// The flat page and its copies around the bend share the same place in the conversation.
	let at = $state(0);
</script>

<script lang="ts">
	const beat = $derived(BEATS[at]);
</script>

<div class="thread">
	<div class="intro">
		<h3>Making this panorama</h3>
		<p>I use AI to try ideas in code. Here are five things I told it while we built this site.</p>
	</div>

	<div class="index">
		{#each BEATS as { title }, i (title)}
			<button
				aria-label="Moment {i + 1} of {BEATS.length}, {title}"
				aria-current={i === at ? 'step' : undefined}
				onclick={() => (at = i)}
			>
				<span>0{i + 1}</span><b>{title}</b>
			</button>
		{/each}
	</div>

	<div class="excerpt" aria-live="polite" aria-atomic="true">
		<svg class="quotes" viewBox="0 0 11 5" aria-hidden="true">
			<path d="M0 5V2L2 0H5L3 2H5V5ZM6 5V2L8 0H11L9 2H11V5Z" fill="currentColor" />
		</svg>
		{#key at}
			<blockquote>{beat.said}</blockquote>
			<p>{beat.then}</p>
		{/key}
	</div>

	<div class="controls">
		<time datetime="2026-12-21">21 Dec 2026</time>
		{#each [-1, 1] as direction (direction)}
			<button
				aria-label={direction === -1 ? 'Previous moment' : 'Next moment'}
				onclick={() => (at = (at + direction + BEATS.length) % BEATS.length)}
			>
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
					<path d="M3 12h17m-8-8 8 8-8 8" stroke-width="2" stroke="currentColor" fill="none" />
				</svg>
			</button>
		{/each}
	</div>
</div>

<style>
	.thread {
		display: grid;
		height: 100%;
		grid-template:
			'intro excerpt' 1fr
			'index excerpt' auto
			'index controls' auto / 29% 1fr;
		gap: 3cqh 7cqw;
		padding-block: 4cqh;
	}
	h3 {
		font-size: clamp(1.25rem, 2.55cqw, 2.75rem);
		line-height: 1.05;
		letter-spacing: -0.04em;
	}
	p {
		color: var(--dim);
		font-size: clamp(1rem, min(1.9cqw, 3.9cqh), 1.625rem);
		line-height: 1.4;
	}
	.intro {
		grid-area: intro;
	}
	.intro p {
		margin-top: 1em;
		max-width: 30ch;
		font-size: clamp(0.9375rem, min(1.65cqw, 3.7cqh), 1.375rem);
	}
	.index {
		grid-area: index;
		align-self: end;
	}
	button {
		cursor: pointer;
	}
	.index button {
		display: flex;
		width: 100%;
		height: clamp(2.75rem, 9cqh, 5rem);
		align-items: center;
		gap: 1em;
		border-top: 1px solid var(--line);
		color: var(--dim);
		font-size: clamp(0.9375rem, 1.8cqw, 1.5rem);
		letter-spacing: -0.025em;
	}
	.index button[aria-current] {
		color: var(--ember);
		border-color: currentColor;
		border-width: 3px;
	}
	span,
	time {
		font:
			clamp(0.75rem, 1.25cqw, 1rem) 'Departure Mono',
			monospace;
		text-transform: uppercase;
	}
	.excerpt {
		grid-area: excerpt;
		display: flex;
		flex-direction: column;
		align-items: start;
		padding-top: 4cqh;
		gap: 3.5cqh;
	}
	.quotes {
		height: 11cqh;
		color: var(--ember);
	}
	blockquote {
		font-size: min(5.25cqw, 9.1cqh);
		font-weight: 700;
		letter-spacing: -0.05em;
		line-height: 1.02;
		text-wrap: balance;
	}
	.excerpt p {
		max-width: 44ch;
	}
	.controls {
		grid-area: controls;
		display: flex;
		align-items: center;
		justify-content: end;
		gap: 0.625rem;
	}
	time {
		margin-right: auto;
		color: var(--mute);
	}
	.controls button {
		display: grid;
		width: 42px;
		height: 42px;
		place-items: center;
		border: 1.5px solid;
		border-radius: 50%;
	}
	.controls button:first-of-type svg {
		rotate: 180deg;
	}
	button:focus-visible {
		outline: 2px solid var(--paper);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.thread button:hover {
			color: var(--ember);
		}
	}
	@container (width < 38rem) {
		.thread {
			grid-template:
				'intro intro' auto
				'excerpt excerpt' 1fr
				'index controls' auto / 1fr auto;
			gap: 2cqh 4cqw;
			padding-block: 2cqh;
		}
		.intro p {
			max-width: 44ch;
			margin-top: 0.6em;
		}
		.excerpt {
			padding-top: clamp(3cqh, 16cqh - 15cqw, 10cqh);
			gap: 3cqh;
		}
		.quotes {
			height: 7cqh;
		}
		blockquote {
			font-size: min(10cqw, 5.5cqh);
		}
		.index {
			display: flex;
			gap: 1cqw;
		}
		.index button {
			justify-content: center;
			height: 2.75rem;
		}
		.index b,
		time {
			display: none;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		blockquote,
		.excerpt p {
			animation: arrive 360ms cubic-bezier(0.1, 0.9, 0.2, 1) backwards;
		}
		.excerpt p {
			animation-delay: 70ms;
		}
	}
	@keyframes arrive {
		from {
			opacity: 0;
			translate: 32px 0;
		}
	}
</style>
