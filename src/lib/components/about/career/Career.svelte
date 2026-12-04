<!-- 02 — Career: the timeline, then the toolbox. -->
<script lang="ts">
	import { onMount } from 'svelte';

	import { roles } from '../content';
	import SectionHeader from '../SectionHeader.svelte';
	import CurrentRole from './CurrentRole.svelte';
	import { History } from './history.svelte';
	import PastRole from './PastRole.svelte';
	import Toolbox from './Toolbox.svelte';

	/* One History for the list: it tracks which past roles are open. */
	const history = new History();

	onMount(() => () => history.dispose());
</script>

<section class="career" aria-labelledby="career-title">
	<SectionHeader
		eyebrow="02 — The path"
		id="career-title"
		intro="I started as a designer who kept opening the inspector. Somewhere along the way the handoff disappeared — now the design and the code are the same artifact."
	>
		{#snippet title()}From pushing pixels<br /> to shipping the system.{/snippet}
	</SectionHeader>

	<div class="history">
		<ol class="timeline">
			<CurrentRole />
			{#each roles as role (role.id)}
				<PastRole {role} {history} />
			{/each}
		</ol>
		<p class="annotation" aria-hidden="true">
			↳ hover or tap a role for the story · click keeps it open
		</p>
	</div>

	<Toolbox />
</section>

<style>
	.career {
		display: flex;
		flex-direction: column;
		gap: 40px;
		padding-block: 40px;

		@media (width >= 768px) {
			gap: 56px;
			padding-block: 48px;
		}

		@media (width >= 1024px) {
			gap: 72px;
			padding-block: 56px;
		}
	}

	.history {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.timeline {
		margin: 0;
		padding: 0;
		list-style: none;
		box-shadow: inset 0 1px var(--rule);
	}
</style>
