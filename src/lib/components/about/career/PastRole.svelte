<!--
	A past role is a disclosure: the title is the button, stretched over the whole
	row so anywhere is a tap target. Open rows come up to full strength and their
	details (dates, place, summary) slide down.
-->
<script lang="ts">
	import type { Role } from '../content';
	import { formatSpan, type History } from './history.svelte';

	interface Props {
		role: Role;
		history: History;
	}

	let { role, history }: Props = $props();

	const open = $derived(history.isOpen(role.id));
	const detailsId = $derived(`role-${role.id}`);
</script>

<li
	class={['role', open && 'open']}
	style:--fade={role.fade}
	onpointerenter={(event) => history.enter(role.id, event)}
	onpointerleave={() => history.leave(role.id)}
>
	<div class="year"><span>{role.years}</span></div>
	<span class="rail" aria-hidden="true"></span>
	<div class="content">
		<h3>
			<button
				type="button"
				class="toggle"
				aria-expanded={open}
				aria-controls={detailsId}
				onclick={() => history.toggle(role.id)}
			>
				{role.title}<span class={['icon', history.isPinned(role.id) && 'pinned']} aria-hidden="true"
				></span>
			</button>
		</h3>
		<p class="org">{role.org}</p>
		<div class="details" id={detailsId} inert={!open}>
			<div class="details-inner">
				<p class="span-meta label">
					{formatSpan(role.start, role.end)}{role.place ? ` · ${role.place}` : ''}
				</p>
				<p class="summary">{role.summary}</p>
			</div>
		</div>
	</div>
	<span class="flag" aria-hidden="true">{role.flag}</span>
</li>

<style>
	/* Phones stack (no rail); tablet year 104 · rail 24 · content · flag 72;
	   desktop year 156 · rail 54 · content 768 · flag. */
	.role {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding-block: 24px;
		box-shadow: inset 0 -1px var(--rule);
		opacity: var(--fade, 1);

		&:last-child {
			box-shadow: none;
		}

		&:is(:hover, .open) {
			opacity: 1;
		}

		&:has(.toggle:focus-visible) {
			outline: 2px solid var(--color-focus);
			outline-offset: 4px;
		}

		@media (width >= 768px) {
			display: grid;
			grid-template-columns: 104px 24px minmax(0, 1fr) 72px;
			gap: 24px;
			padding-block: 32px;
		}

		@media (width >= 1024px) {
			grid-template-columns: 156px 54px minmax(0, 768px) minmax(72px, 1fr);
			gap: 48px;
		}
	}

	.year {
		display: flex;
		flex-direction: column;
		color: var(--color-text-muted);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}

	/* Rail: a 7px ring centred in its column. */
	.rail {
		display: none;
		place-self: start center;
		inline-size: 7px;
		block-size: 7px;
		margin-block-start: 8.5px;
		border: 1px solid var(--color-text-muted);
		border-radius: 50%;

		@media (width >= 768px) {
			display: block;
		}
	}

	.content {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	h3 {
		color: var(--color-text-muted);
		font-size: 1.5rem;
		font-style: italic;
		line-height: 1.333;

		@media (width >= 768px) {
			font-size: 1.75rem;
			line-height: 1.142;
		}

		.open & {
			color: var(--color-text);
		}
	}

	.toggle {
		display: inline-flex;
		gap: 12px;
		align-items: center;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		cursor: pointer;

		/* The row's outline shows focus instead. */
		&:focus-visible {
			outline: none;
		}

		&::after {
			content: '';
			position: absolute;
			inset: 0;
		}
	}

	/* A plus that turns to a minus once the row is pinned open. */
	.icon {
		position: relative;
		flex: none;
		inline-size: 10px;
		block-size: 10px;
		color: var(--color-text-muted);

		&::before,
		&::after {
			content: '';
			position: absolute;
			inset: 50% 0 auto;
			block-size: 1px;
			background: currentColor;
		}

		&::after {
			rotate: 90deg;
		}

		&.pinned::after {
			rotate: 0deg;
		}

		.open & {
			color: var(--color-ember);
		}
	}

	.org {
		color: var(--color-text-muted);
		font-size: 0.875rem;
		line-height: 1.714;
	}

	/* Collapsed rows keep Pencil's 128px: the details take no space (and the
	   negative margin cancels the content gap). */
	.details {
		display: grid;
		grid-template-rows: 0fr;
		margin-block-start: -8px;
		opacity: 0;

		.open & {
			grid-template-rows: 1fr;
			opacity: 1;
		}
	}

	.details-inner {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-block-size: 0;
		overflow: hidden;

		/* A margin, not padding: padding can't collapse inside the 0fr row. */
		> :first-child {
			margin-block-start: 16px;
		}
	}

	.span-meta {
		font-size: 10px;
		letter-spacing: 1.5px;
	}

	.summary {
		max-inline-size: 620px;
		color: var(--color-text-soft);
		font-size: 0.9375rem;
		line-height: 1.6;
	}

	.flag {
		color: var(--color-text-faint);
		font: 400 9px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}

	@container style(--motion: full) {
		.role {
			transition: opacity 200ms var(--ease);
		}

		.icon::after {
			transition: rotate 200ms var(--ease);
		}

		.details {
			transition:
				grid-template-rows 280ms var(--ease),
				opacity 200ms var(--ease);
		}
	}
</style>
