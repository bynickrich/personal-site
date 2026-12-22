<script lang="ts" module>
	// Shared by the tile and its copies in the bend.
	let at = $state(50);
</script>

<script lang="ts">
	interface Props {
		before: string;
		after: string;
		/** What the slider compares. */
		label: string;
		live: boolean;
	}
	let { before, after, label, live }: Props = $props();
</script>

<div class="wipe" style:--at="{at}%">
	<img src={after} alt="" />
	<img class="before" src={before} alt="" />
	<span class="line" aria-hidden="true"></span>
	<input type="range" bind:value={at} aria-label={label} disabled={!live} />
	<p aria-hidden="true"><span>Before</span><span>After</span></p>
</div>

<style>
	.wipe {
		position: absolute;
		inset: 0;
	}
	img {
		position: absolute;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 0 0;
	}
	.before {
		clip-path: inset(0 calc(100% - var(--at)) 0 0);
	}
	.line {
		position: absolute;
		inset: 0 auto 0 var(--at);
		width: 6px;
		translate: -50%;
		background: var(--ember);
	}
	.line::after {
		content: '↔';
		position: absolute;
		top: 50%;
		left: 50%;
		display: grid;
		width: 3rem;
		height: 3rem;
		place-items: center;
		translate: -50% -50%;
		background: var(--ember);
		color: var(--ink);
		font-weight: 700;
	}
	input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		cursor: ew-resize;
		opacity: 0;
		touch-action: pan-y;
	}
	.wipe:has(input:focus-visible) {
		outline: 3px solid var(--paper);
		outline-offset: -3px;
	}
	.wipe p[aria-hidden] {
		position: absolute;
		inset: auto 0 0;
		display: flex;
		max-width: none;
		justify-content: space-between;
		pointer-events: none;
	}
	p span {
		padding: 0.5rem 0.75rem;
		background: var(--ink);
		color: var(--paper);
		font-weight: 700;
	}
</style>
