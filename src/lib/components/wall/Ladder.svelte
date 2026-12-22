<script lang="ts" module>
	/** The hint ladder from svelte-practice, applied to the stopwatch kata. */
	const HINTS = [
		{ title: 'A question', text: 'What keeps firing after you press Pause?' },
		{ title: 'The concept', text: 'An $effect can return a cleanup function. When does it run?' },
		{
			title: 'The shape',
			text: 'Start the interval in the effect. Save its ID. Cancel it in cleanup.'
		},
		{
			title: 'A similar problem',
			text: 'A timeout works the same way. Its cleanup calls clearTimeout(id).'
		},
		{ title: 'Fill in the blank', code: 'return () => ____(id)' }
	] as const;
	const FIX = { title: 'The fix', code: 'return () => clearInterval(id)' };
	// Shared by the flat page and its copies in the bend.
	let step = $state(0);
</script>

<script lang="ts">
	const solved = $derived(step === HINTS.length);
	const hint = $derived(solved ? FIX : HINTS[step]);
</script>

<div class="ladder">
	<div>
		<h3>One hint at a time</h3>
		<p>
			I ask AI for hints so I can write the code myself. Say I’ve built a stopwatch that won’t
			pause.
		</p>
	</div>
	<div class="example">
		<div class="steps" aria-hidden="true">
			{#each HINTS as { title }, i (title)}<i class={{ reached: i <= step }}></i>{/each}
		</div>
		<div aria-live="polite" aria-atomic="true">
			<div class="key">{solved ? '✓' : `0${step + 1}`} / {hint.title}</div>
			{#if 'code' in hint}
				<code>{hint.code}</code>
			{:else}
				<strong>{hint.text}</strong>
			{/if}
		</div>
	</div>
	<button onclick={() => (step = solved ? 0 : step + 1)}>
		{solved ? 'Start again' : step === HINTS.length - 1 ? 'See the fix' : 'Next hint'}
		<span aria-hidden="true">{solved ? '↺' : '→'}</span>
	</button>
</div>

<style>
	.ladder {
		display: grid;
		height: 100%;
		grid-template-rows: auto 1fr auto;
		padding-block: 4cqh;
	}
	h3 {
		font-size: clamp(1.375rem, min(10cqw, 10cqh), 4.5rem);
		line-height: 1.05;
		letter-spacing: -0.05em;
	}
	p {
		margin-top: 3cqh;
		max-width: 35ch;
		font-size: clamp(0.9375rem, 4cqw, 1.5rem);
		line-height: 1.4;
		color: var(--dim);
	}
	.example {
		align-self: center;
		min-height: 32cqh;
	}
	.steps {
		display: flex;
		gap: 1.25cqw;
	}
	i {
		flex: 1;
		height: clamp(3px, 0.9cqh, 8px);
		background: var(--face);
	}
	.reached {
		background: var(--ember);
	}
	.key {
		margin-block: 3cqh 2cqh;
		font:
			clamp(0.75rem, 3cqw, 1rem) 'Departure Mono',
			monospace;
		text-transform: uppercase;
		color: var(--ember);
	}
	strong {
		display: block;
		max-width: 27ch;
		font-size: clamp(1.125rem, min(6.1cqw, 6.5cqh), 2.5rem);
		letter-spacing: -0.035em;
		line-height: 1.15;
	}
	code {
		font:
			min(5.15cqw, 1.75rem) 'Departure Mono',
			monospace;
	}
	button {
		display: flex;
		align-items: center;
		gap: 0.75em;
		justify-self: start;
		min-height: 2.75rem;
		font-size: clamp(1rem, 4cqw, 1.375rem);
		font-weight: 700;
		cursor: pointer;
	}
	span {
		color: var(--ember);
	}
	button:focus-visible {
		outline: 2px solid var(--ember);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		button:hover {
			color: var(--ember);
		}
	}
	@container (height < 24rem) {
		.ladder {
			padding-block: 1cqh 0;
		}
		p {
			margin-top: 2cqh;
			max-width: none;
			font-size: clamp(0.875rem, 5cqh, 1.125rem);
			line-height: 1.3;
		}
		.example {
			min-height: 36cqh;
		}
		.key {
			margin-block: 2.5cqh 1.75cqh;
		}
		strong {
			max-width: none;
		}
	}
</style>
