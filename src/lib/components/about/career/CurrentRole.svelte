<!--
	The current role leads the timeline. Hover: the row opens up a little, the end
	year ticks up to "Now" and the ember line refills to tenure.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	import { currentTags } from '../content';
	import { formatSpan } from './history.svelte';
	import { YearTicker } from './year-ticker.svelte';

	const ticker = new YearTicker(2024);

	onMount(() => () => ticker.dispose());

	/* Touch has no hover, and iOS fires pointerleave right after the tap: let a
	   tap's run play out rather than cancel it at once. */
	const leave = (event: PointerEvent): void => {
		if (event.pointerType !== 'touch') ticker.stop();
	};
</script>

<li class="role" onpointerenter={() => ticker.run()} onpointerleave={leave}>
	<div class="year">
		<span
			><span class="visually-hidden">2024 — Now</span><span aria-hidden="true"
				>2024 — {ticker.end}</span
			></span
		>
		<span class="tenure" aria-hidden="true"></span>
	</div>
	<span class="rail" aria-hidden="true"></span>
	<div class="content">
		<h3>Design Engineer</h3>
		<p class="org">PMI · Project Management Institute</p>
		<p class="span-meta label">{formatSpan('2024-09')} · United States</p>
		<p class="body">
			Leading Catalyst 2.0 — a multi-brand design system serving PMI and Infinity. Radix and Shadcn
			primitives composed into isolated, rolling-release packages, documented in Fumadocs.
		</p>
		<ul class="tags label">
			{#each currentTags as tag (tag)}
				<li>{tag}</li>
			{/each}
		</ul>
	</div>
	<p class="note annotation" aria-hidden="true">
		↳ hover: row expands,<br />&nbsp; year ticks up 2023 → NOW,<br />&nbsp; ember line fills to
		tenure
	</p>
</li>

<style>
	/* Phones stack (no rail); tablet year 104 · rail 24 · content; desktop year
	   156 · rail 54 · content 666 · the note in its own column. */
	.role {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding-block: 32px;
		box-shadow: inset 0 -1px var(--rule);

		@media (width >= 768px) {
			display: grid;
			grid-template-columns: 104px 24px minmax(0, 1fr);
			gap: 16px 24px;
			padding-block: 40px;

			&:hover {
				padding-block: 48px;
			}
		}

		@media (width >= 1024px) {
			grid-template-columns: 156px 54px minmax(0, 666px) minmax(140px, 1fr);
			column-gap: 48px;
		}
	}

	.year {
		display: flex;
		flex-direction: column;
		gap: 6px;
		color: var(--color-ember);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}

	/* Progress Track: ember filled to tenure (84 of 120). */
	.tenure {
		inline-size: min(100%, 120px);
		block-size: 2px;
		background: linear-gradient(var(--color-ember), var(--color-ember)) 0 / 70% 100% no-repeat
			var(--rule-strong);
	}

	/* Rail: a solid 10px node, centred in its column. */
	.rail {
		display: none;
		place-self: start center;
		inline-size: 10px;
		block-size: 10px;
		margin-block-start: 7px;
		border-radius: 50%;
		background: var(--color-ember);

		@media (width >= 768px) {
			display: block;
		}
	}

	.content {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	h3 {
		font-size: 2.125rem;
		line-height: 1.176;

		@media (width >= 768px) {
			font-size: 2.75rem;
			line-height: 1.272;
		}
	}

	.org {
		color: var(--color-text-soft);
		font-size: 0.875rem;
		line-height: 1.714;
	}

	/* "Sep 2024 — Present · 2 yrs 4 mos · United States" */
	.span-meta {
		color: var(--color-ember);
		font-size: 10px;
		letter-spacing: 1.5px;
	}

	.body {
		max-inline-size: 620px;
		color: var(--color-text-soft);
		line-height: 1.5;
	}

	/* Tags stack until desktop, where they run in a row with "·" between. */
	.tags {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 8px 0 0;
		list-style: none;
		font-size: 10px;
		letter-spacing: 1.5px;

		@media (width >= 1024px) {
			flex-direction: row;
			gap: 24px;

			li + li::before {
				content: '·';
				margin-inline-end: 24px;
				color: var(--color-text-faint);
			}
		}
	}

	/* Under the content on tablet, its own column on desktop. Pencil breaks it
	   into three lines; keep them whole. */
	.note {
		white-space: nowrap;

		@media (width >= 768px) {
			grid-column: 3;
		}

		@media (width >= 1024px) {
			grid-column: 4;
			grid-row: 1;
		}
	}

	@container style(--motion: full) {
		.role {
			transition: padding-block 300ms var(--ease);
		}

		/* The line refills to tenure as the year ticks up. */
		.role:hover .tenure {
			animation: tenure 700ms var(--ease) both;
		}
	}

	@keyframes tenure {
		from {
			background-size: 0 100%;
		}
	}
</style>
