<script lang="ts">
	import type { Snippet } from 'svelte';

	import { SECTIONS } from './content';
	import { isPart, siblings, type Chapter, type Story } from './stories';
	import Tile from './Tile.svelte';

	interface Props {
		story: Story;
		link: (to: string) => string;
		tilt: number;
		stage: Snippet;
	}

	let { story, link, tilt, stage }: Props = $props();

	const parent = $derived(SECTIONS.find(({ id }) => id === story.parent)?.title ?? '');
	const figures = $derived(story.chapters.filter(({ parts }) => isPart(parts.demo)));
	const folio = (number: number): string => String(number).padStart(2, '0');
	const areas = (rows: string[]): string => rows.map((row) => `"${row}"`).join(' ');
</script>

{#snippet tiles(chapter: Chapter)}
	{#if chapter.tiles}
		{const { wide, tall } = $derived(chapter.tiles)}
		<div class="fit">
			<div
				class="tiles"
				style:--wide={areas(wide)}
				style:--tall={areas(tall)}
				style:--across={wide[0].split(' ').length}
			>
				{#each new Set(wide.flatMap((row) => row.split(' '))) as id (id)}
					{const part = $derived(chapter.parts[id])}
					{#if isPart(part)}
						<Tile area={id} tone={chapter.tones[id]}>
							{@render part(true)}
						</Tile>
					{/if}
				{/each}
			</div>
		</div>
	{/if}
{/snippet}

<article aria-labelledby="title-{story.id}">
	<header class={{ kata: story.kata }}>
		<div>
			<h1 id="title-{story.id}" tabindex="-1">{story.title}</h1>
			<p class="summary">{story.summary}</p>
		</div>
		{#if story.chapters.length}
			<nav aria-label="Chapters">
				{#each story.chapters as chapter, index (chapter.id)}
					<a href="#{chapter.id}" data-sveltekit-replacestate>
						<span class="folio">{folio(index + 1)}</span>{chapter.title}
					</a>
				{/each}
			</nav>
		{/if}
		{#if story.kata}
			<div class="stage">{@render stage()}</div>
		{/if}
	</header>

	{#if story.cover}
		{@render tiles(story.cover)}
	{/if}

	{#if story.kata}
		{const { idea, code, note } = $derived(story.kata)}
		<section>
			<h2>The idea</h2>
			<div class="body">
				<p class="line">{idea}</p>
				{#if note}<p>{note}</p>{/if}
				{#if code}
					<figure>
						<pre>{code}</pre>
						<figcaption>From my practice repo</figcaption>
					</figure>
				{/if}
			</div>
		</section>
	{/if}

	{#each story.chapters as chapter, index (chapter.id)}
		{const { text, demo, spec, code } = $derived(chapter.parts)}
		<section id={chapter.id} tabindex="-1">
			<h2><span class="folio">{folio(index + 1)}</span>{chapter.title}</h2>
			<div class="body">
				{#if chapter.line && chapter.line !== chapter.title}
					<p class="line">{chapter.line}</p>
				{/if}
				{#if chapter.draft}
					<p class="folio">Draft · visible in development</p>
					<p>{chapter.draft}</p>
				{/if}
				{#if isPart(text)}{@render text(true)}{/if}
				{#if isPart(code)}{@render code(true)}{/if}
				{#if isPart(spec)}{@render spec(true)}{/if}
			</div>
			{#if isPart(demo)}
				<figure>
					<div class="play">
						<Tile area="{chapter.id}-demo" tone={chapter.tones.demo}>
							{@render demo(true)}
						</Tile>
					</div>
					<figcaption>
						<span class="folio">Fig. {folio(figures.indexOf(chapter) + 1)}</span>
						{chapter.caption ?? chapter.title}
					</figcaption>
				</figure>
			{/if}
		</section>
	{/each}

	<!-- All links here, including the tile's own link, stay in this history entry. -->
	<footer data-sveltekit-replacestate data-sveltekit-reset="false">
		<div class="onward">
			<Tile
				area="next"
				tone="next"
				href={link(story.next?.id ?? story.parent)}
				label={story.next?.title ?? `All ${parent.toLowerCase()}`}
				detail={story.next ? '→' : '←'}
				{tilt}
			>
				<p class="folio">{story.next ? 'Read next' : 'Back to'}</p>
			</Tile>
		</div>
		<nav aria-label={parent}>
			{#each siblings(story) as sibling, index (sibling.id)}
				<a href={link(sibling.id)} aria-current={sibling.id === story.id ? 'page' : undefined}>
					<span class="folio">{folio(index + 1)}</span>{sibling.title}
				</a>
			{/each}
		</nav>
	</footer>
</article>

<style>
	article {
		--space: clamp(2.75rem, 7cqw, 5rem);
		--pad: clamp(0.75rem, 2cqw, 1.375rem);
		padding: clamp(1.25rem, 4.75cqw, 3.5rem) clamp(1rem, 5cqw, 3.5rem);
	}
	header {
		display: grid;
		gap: 1.25rem;
		margin-bottom: clamp(1.5rem, 4cqw, 3rem);
	}
	h1 {
		margin-left: -0.045em;
		font-size: clamp(2rem, 12cqw, 5rem);
		line-height: 1;
		letter-spacing: -0.06em;
	}
	h1:focus,
	section:focus {
		outline: none;
	}
	article .summary {
		margin-top: 1rem;
		max-width: 34ch;
		font-size: clamp(1.125rem, 2.5cqw, 1.625rem);
		letter-spacing: -0.02em;
		line-height: 1.35;
		color: var(--dim);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		align-content: start;
		column-gap: 1.25rem;
	}
	a {
		display: flex;
		align-items: baseline;
		gap: 0.625rem;
		padding-block: 0.5rem;
		color: var(--paper);
		text-decoration: none;
		line-height: 1.3;
	}
	a:is(:hover, :focus-visible, [aria-current]) {
		color: var(--ember);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	a:focus-visible {
		outline: 2px solid var(--ember);
		outline-offset: 2px;
	}
	.folio {
		color: var(--ember);
		font:
			clamp(0.8125rem, 1.5cqw, 1rem) 'Departure Mono',
			monospace;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.stage {
		min-height: 12rem;
		height: min(58cqw, 21rem);
	}
	.fit {
		container-type: inline-size;
	}
	.tiles {
		--gap: clamp(0.5rem, 1.5cqw, 0.875rem);
		display: grid;
		grid-template-areas: var(--tall);
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: repeat(2, 32cqw) 11rem 13rem;
		gap: var(--gap);
	}
	/* Keep the type on the covers proportionate to the space each tile actually gets. */
	article .tiles :global(h2) {
		max-width: none;
		font-size: clamp(1rem, 10cqw, 1.5rem);
		line-height: 1.1;
	}
	article .tiles :global(.huge) {
		max-width: none;
		font-weight: 700;
		text-wrap: balance;
		font-size: clamp(1.25rem, 8cqw, 2rem);
		letter-spacing: -0.035em;
		line-height: 1.05;
	}
	article .tiles :global(p:not(.huge)) {
		position: static;
		max-width: 40ch;
		margin-top: 0.625rem;
		font-size: clamp(0.875rem, 5cqw, 1.125rem);
		font-weight: 450;
		line-height: 1.35;
	}
	@container (height >= 18rem) {
		article .tiles :global(.huge) {
			font-size: min(15cqw, 3.375rem);
			letter-spacing: -0.05em;
		}
		article .tiles :global(.lead:not(.huge)) {
			position: absolute;
			inset: auto var(--pad) var(--pad);
			font-size: clamp(1rem, 5.6cqw, 1.25rem);
		}
	}
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.5rem;
		margin-top: var(--space);
		padding-top: clamp(1.25rem, 3.2cqw, 2.25rem);
		scroll-margin-top: 1rem;
		border-top: 1px solid var(--line);
	}
	article section > h2 {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		max-width: none;
		font-size: clamp(1.125rem, 2.25cqw, 1.5rem);
		line-height: 1.15;
		letter-spacing: -0.03em;
	}
	h2 .folio {
		font-size: 1.5rem;
		line-height: 1;
	}
	.body {
		font-size: clamp(1.0625rem, 1.95cqw, 1.25rem);
		line-height: 1.6;
		color: var(--dim);
	}
	article .body :global(p) {
		max-width: 60ch;
		margin: 0 0 1em;
	}
	article .body p.line {
		max-width: 29ch;
		color: var(--paper);
		font-size: clamp(1.625rem, 3.75cqw, 2.625rem);
		font-weight: 620;
		letter-spacing: -0.04em;
		line-height: 1.1;
		text-wrap: balance;
	}
	.body :global(h3) {
		margin: 1.5em 0 0.35em;
		color: var(--paper);
		font-size: 1.1em;
		letter-spacing: -0.02em;
	}
	.body :global(pre) {
		padding: var(--pad);
		overflow: auto;
		max-height: none;
		background: var(--ink);
		color: var(--paper);
		font:
			clamp(0.8125rem, 1.45cqw, 1rem) / 1.6 'Departure Mono',
			monospace;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		tab-size: 2;
	}
	article .body :global(> :last-child) {
		margin-bottom: 0;
	}
	section > figure {
		grid-column: 1 / -1;
	}
	.play {
		height: clamp(20rem, 53cqw, 30rem);
	}
	figcaption {
		display: flex;
		gap: 1rem;
		margin-top: 0.75rem;
		font-size: 0.9375rem;
		line-height: 1.4;
		color: var(--dim);
	}
	footer {
		margin-top: var(--space);
	}
	.onward {
		height: clamp(7.5rem, 17cqw, 11rem);
		margin-bottom: 1.25rem;
	}
	.onward .folio {
		color: inherit;
	}
	.onward :global(.foot) {
		font-size: clamp(1.625rem, 5.5cqw, 3.75rem);
		letter-spacing: -0.04em;
		line-height: 1;
	}
	footer a {
		color: var(--dim);
	}
	footer a .folio {
		color: var(--mute);
	}
	@container (width >= 42rem) {
		header {
			grid-template-columns: minmax(0, 1fr) 33%;
			gap: 1rem 5cqw;
		}
		header nav {
			flex-direction: column;
		}
		h1 {
			font-size: min(8cqw, 5rem);
		}
		.kata {
			grid-template-columns: minmax(0, 1fr) 40%;
			align-content: center;
		}
		.kata h1 {
			font-size: min(7cqw, 4.75rem);
		}
		.kata .stage {
			grid-area: 1 / 2 / 3 / 3;
			height: 31cqw;
		}
		section {
			grid-template-columns: minmax(0, 26%) minmax(0, 1fr);
			gap: 3.25rem 5cqw;
		}
		article section > h2 {
			flex-direction: column;
		}
		h2 .folio {
			font-size: 7cqw;
		}
	}
	@container (width >= 40rem) {
		.tiles {
			grid-template-areas: var(--wide);
			grid-template-rows: none;
			grid-template-columns: repeat(var(--across), minmax(0, 1fr));
			grid-auto-rows: max(11rem, calc((100cqw - (var(--across) - 1) * var(--gap)) / var(--across)));
		}
	}
</style>
