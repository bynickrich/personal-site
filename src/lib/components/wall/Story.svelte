<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';

	import { SECTIONS } from './content';
	import Name from './Name.svelte';
	import Ruler from './Ruler.svelte';
	import { isPart, siblings, type Chapter, type Story } from './stories';
	import Tile from './Tile.svelte';

	interface Props {
		story: Story;
		link: (to: string) => string;
		tilt: number;
		/** True while the title is on its way to or from a tile. */
		flying: boolean;
		page?: HTMLElement;
		/** The big tile at the top of a kata. */
		stage: Snippet;
	}
	let { story, link, tilt, flying, page = $bindable(), stage }: Props = $props();

	const parent = $derived(SECTIONS.find(({ id }) => id === story.parent)?.title ?? '');
	/** Demos are numbered through the whole page, like figures in a book. */
	const figures = $derived(story.chapters.filter(({ parts }) => isPart(parts.demo)));

	const folio = (number: number): string => String(number).padStart(2, '0');

	/** The ruler only shows here, so only here is it worth updating. */
	const wide = new MediaQuery('(min-width: 64rem)', true);
	let scrollY = $state(0);
	let innerHeight = $state(0);
	let topHeight = $state(0);
	let marks = $state<number[]>([]);
	let length = $state(1);
	const progress = $derived(Math.max(0, Math.min(1, scrollY / length)));
	const current = $derived(marks.findLastIndex((mark) => mark <= progress + 0.01));

	const mount: Attachment<HTMLElement> = (node) => {
		page = node;
		return () => {
			if (page === node) page = undefined;
		};
	};

	const measure: Attachment<HTMLElement> = (article) => {
		const read = (): void => {
			length = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
			marks = [...article.querySelectorAll('.chapter')].map((chapter) =>
				Math.min(1, (chapter.getBoundingClientRect().top + window.scrollY - 96) / length)
			);
		};
		const observer = new ResizeObserver(read);
		observer.observe(article);
		observer.observe(document.documentElement);
		return () => observer.disconnect();
	};

	/** The big heading shrinks to whatever room is left above the page. CSS sets the smallest. */
	const sizes = $derived.by(() => {
		if (!topHeight || !page) return undefined;
		const { fontSize } = getComputedStyle(page.querySelector('.top a') ?? page);
		const keep = Number(getComputedStyle(page).getPropertyValue('--keep'));
		return { font: parseFloat(fontSize), keep };
	});
	const scale = $derived(
		sizes && Math.max(sizes.keep, Math.min(1, (topHeight - scrollY - 12) / sizes.font))
	);

	/** The chapter number rolls up to reveal the headline as it comes into view. */
	const reached = (index: number): boolean =>
		prefersReducedMotion.current ||
		!(index in marks) ||
		(marks[index] - progress) * length < innerHeight * 0.5;

	const areas = (rows: string[]): string => rows.map((row) => `"${row}"`).join(' ');
</script>

<svelte:window bind:scrollY bind:innerHeight />

{#snippet opener(id: string, title: string, line?: string, number?: number)}
	{const turned = $derived(number === undefined || reached(number - 1))}
	<div class="opener">
		<header data-turn="lead-{id}">
			<div class={['flip', { turned }]}>
				{#if number}
					<div class="digit" aria-hidden="true"><span>{folio(number)}</span></div>
				{/if}
				<h2>
					{#if number}<span>{folio(number)}</span>{/if}{title}
				</h2>
				{#if line && line !== title}<p class="line">{line}</p>{/if}
			</div>
		</header>
	</div>
{/snippet}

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
						<Tile
							area={id}
							id={id === 'cover' ? story.tile : id}
							tone={chapter.tones[id]}
							stage={id === 'cover'}
							busy
						>
							{@render part(true)}
						</Tile>
					{/if}
				{/each}
			</div>
		</div>
	{/if}
{/snippet}

<div class="page" {@attach mount}>
	<div class="top" bind:clientHeight={topHeight}>
		<Name text={parent} href={link(story.parent)} label="Back to {parent}" as="landmark" {scale} />
	</div>

	<nav class="rail" aria-label={parent}>
		<ol role="list">
			{#each siblings(story) as sibling, index (sibling.id)}
				{const here = $derived(sibling.id === story.id)}
				<li>
					<a href={link(sibling.id)} aria-current={here ? 'page' : undefined}>
						<span>{index + 1}</span><b>{sibling.title}</b>
					</a>
					{#if here && story.chapters.length}
						<ol role="list">
							{#each story.chapters as chapter, at (chapter.id)}
								<li>
									<a href="#{chapter.id}" class={{ reading: at === current }}>{chapter.title}</a>
								</li>
							{/each}
						</ol>
					{/if}
				</li>
			{/each}
		</ol>
	</nav>

	<article {@attach measure}>
		<h1
			id="title-{story.id}"
			tabindex="-1"
			style:view-transition-name={flying ? 'title' : undefined}
		>
			{story.title}
		</h1>
		<p class="summary" data-turn="summary">{story.summary}</p>

		{#if story.cover}
			{@render tiles(story.cover)}
		{:else}
			<div class="stage">{@render stage()}</div>
		{/if}

		{#if story.kata}
			{const { idea, code, note } = $derived(story.kata)}
			<div class={['chapter-tiles', { alone: !code && !note }]}>
				{@render opener('idea', 'The idea', idea)}
				{#if code || note}
					<div class="body">
						{#if code}
							<div class="code" data-turn="code">
								<pre>{code}</pre>
								<p class="tag">From my practice repo</p>
							</div>
						{/if}
						{#if note}<p data-turn="note">{note}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#each story.chapters as chapter, index (chapter.id)}
			{const { text, demo, spec, code } = $derived(chapter.parts)}
			<section class="chapter chapter-tiles" id={chapter.id}>
				{@render opener(chapter.id, chapter.title, chapter.line, index + 1)}
				<div class="body">
					{#if chapter.draft}
						<div>
							<p>{chapter.draft}</p>
							<p class="tag">Draft, only you can see this</p>
						</div>
					{/if}
					{#if isPart(text)}
						<div class="prose" data-turn="{chapter.id}-text">{@render text(true)}</div>
					{/if}
					{#if isPart(code)}
						<div class="code" data-turn="{chapter.id}-code">{@render code(true)}</div>
					{/if}
					{#if isPart(spec)}
						<div class="prose" data-turn="{chapter.id}-spec">{@render spec(true)}</div>
					{/if}
				</div>
				{#if isPart(demo)}
					<figure>
						<figcaption>
							<b>Fig. {folio(figures.indexOf(chapter) + 1)}</b>
							<span>{chapter.caption ?? chapter.title}</span>
						</figcaption>
						<div class="play">
							<Tile area="{chapter.id}-demo" tone={chapter.tones.demo} busy>
								{@render demo(true)}
							</Tile>
						</div>
					</figure>
				{/if}
			</section>
		{/each}

		<div class="onward">
			<Tile
				area="next"
				tone="next"
				href={link(story.next?.id ?? story.parent)}
				label={story.next ? 'Next' : 'Back'}
				{tilt}
			>
				<p class="huge">{story.next?.title ?? `All ${parent.toLowerCase()}`}</p>
			</Tile>
		</div>
	</article>

	<div class="measure">
		{#if wide.current}<Ruler {progress} {marks} />{/if}
	</div>
</div>

<style>
	.page {
		--gap: 0.5rem;
		--edge: 1rem;
		/* The big heading shrinks to this as you scroll: small, but still the whole word. */
		--keep: 0.55;
		--strip: calc(var(--name) * var(--keep) + 0.75rem);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding: 0 var(--edge) var(--edge);
		view-transition-name: wall;
	}
	.top {
		view-transition-name: bar;
		z-index: 2;
		position: sticky;
		top: calc(var(--strip) - var(--name) - var(--above));
		margin-inline: calc(var(--edge) * -1);
		padding: var(--above) 0 0 var(--edge);
		background: var(--ground);
	}
	article {
		min-width: 0;
		padding-top: 1rem;
	}

	.rail {
		display: none;
	}
	.rail ol {
		padding: 0;
	}
	a {
		color: var(--mute);
		text-decoration: none;
	}
	a:hover {
		color: var(--ember);
	}
	a:focus-visible {
		outline: 3px solid var(--paper);
		outline-offset: 3px;
	}
	h1 {
		width: fit-content;
		margin-left: -0.04em;
		font-size: clamp(2.25rem, 5vw, 4rem);
		font-weight: 345;
		letter-spacing: -0.05em;
		line-height: 1;
	}
	h1:focus {
		outline: none;
	}
	.page .summary {
		max-width: 38rem;
		margin: 1rem 0 1.5rem;
		color: var(--dim);
		font-size: clamp(1.125rem, 2vw, 1.375rem);
		font-weight: 365;
		letter-spacing: -0.015em;
		line-height: 1.4;
		text-wrap: pretty;
	}

	.fit {
		container-type: inline-size;
	}
	.tiles {
		--n: 2;
		display: grid;
		grid-auto-rows: max(calc((100cqw - (var(--n) - 1) * var(--gap)) / var(--n)), 10rem);
		grid-template-areas: var(--tall);
		grid-template-columns: repeat(var(--n), minmax(0, 1fr));
		gap: var(--gap);
	}
	.stage {
		aspect-ratio: 1;
	}

	.chapter-tiles {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.5rem 5%;
		margin-top: clamp(2.5rem, 8vh, 4.5rem);
		scroll-margin-top: calc(var(--strip) + var(--gap));
	}
	.opener {
		container-type: inline-size;
	}
	header {
		overflow: clip;
	}
	.flip {
		position: relative;
	}
	@media (prefers-reduced-motion: no-preference) {
		.flip {
			transition: transform 620ms cubic-bezier(0.1, 0.9, 0.2, 1);
		}
		.flip:not(.turned) {
			transform: translateY(100%);
		}
	}
	.digit {
		position: absolute;
		inset: 0;
		transform: translateY(-100%);
		container-type: size;
	}
	.digit span,
	h2 span,
	figcaption b {
		color: var(--ember);
		font-family: 'Departure Mono', monospace;
		font-weight: 400;
	}
	.digit span {
		display: block;
		font-size: min(76cqw, 115cqh);
		letter-spacing: -0.055em;
		line-height: 0.86;
		text-indent: -0.05em;
	}
	.page .opener h2 {
		display: flex;
		gap: 0.75rem;
		align-items: baseline;
		max-width: none;
		font-size: 1.0625rem;
		font-weight: 500;
		letter-spacing: -0.015em;
		line-height: 1.35;
	}
	.page .opener .line {
		max-width: 24ch;
		margin-top: 0.875rem;
		font-size: clamp(1.375rem, 11cqw, 2.25rem);
		font-weight: 340;
		letter-spacing: -0.035em;
		line-height: 1.13;
		text-wrap: balance;
	}

	.body {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 1.5rem;
		color: var(--dim);
		font-size: clamp(1.0625rem, 1.5vw, 1.1875rem);
		line-height: 1.6;
	}
	.page .code :global(pre) {
		padding: var(--pad);
		max-height: none;
		background: var(--ink);
		font-size: 0.875rem;
		line-height: 1.6;
		overflow-wrap: anywhere;
	}
	.page .tag {
		margin-top: 0.625rem;
		color: var(--mute);
		font-size: 0.9375rem;
	}

	figure {
		margin: 0;
	}
	figcaption {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		margin-bottom: 0.875rem;
		line-height: 1.4;
	}
	figcaption b {
		flex: none;
	}
	.play {
		height: clamp(20rem, 62vh, 36rem);
	}
	.onward {
		height: clamp(14rem, 34vh, 20rem);
		margin-top: clamp(2.5rem, 8vh, 4.5rem);
	}
	.measure {
		display: none;
	}

	.prose {
		text-wrap: pretty;
	}
	.page .prose :global {
		p {
			max-width: 38rem;
			margin: 0 0 1em;
		}
		p:last-child {
			margin-bottom: 0;
		}
		h3 {
			margin: 1.75rem 0 0.375rem;
			color: var(--paper);
			font-size: 1.125em;
			font-weight: 500;
			letter-spacing: -0.015em;
		}
	}

	@media (min-width: 40rem) {
		.page {
			--gap: 0.75rem;
			--edge: min(5rem, 5.5vw);
			--keep: 0.36;
		}
		.tiles {
			--n: var(--across);
			grid-template-areas: var(--wide);
		}
		.stage {
			aspect-ratio: 16 / 10;
		}
		.chapter-tiles:not(.alone) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr);
		}
		/* Only follow the copy in this row, leaving the demo below it clear. */
		.opener header {
			position: sticky;
			top: calc(var(--strip) + var(--gap));
		}
		figure {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 64rem) {
		.page {
			grid-template-columns: 13rem minmax(0, 58rem) 1fr;
			column-gap: clamp(2rem, 4vw, 5rem);
		}
		.top {
			grid-column: 1 / -1;
		}
		.rail,
		.measure {
			position: sticky;
			top: var(--strip);
			height: calc(100vh - var(--strip));
			padding-block: 1.25rem 1.5rem;
		}
		.rail {
			display: block;
			overflow: auto;
			scrollbar-width: none;
		}
		.rail > ol {
			display: grid;
			gap: 0.25rem;
		}
		.rail li a {
			display: flex;
			background: var(--face);
			color: var(--dim);
			line-height: 2rem;
		}
		.rail li span {
			width: 2.25rem;
			flex: none;
			background: var(--ink);
			font-family: 'Departure Mono', monospace;
			text-align: center;
		}
		.rail li b {
			padding-inline: 0.625rem;
			font-weight: 600;
		}
		.rail li a:hover {
			color: var(--paper);
		}
		.rail li [aria-current] {
			background: var(--paper);
			color: var(--ink);
		}
		.rail [aria-current] span {
			background: var(--ember);
		}
		.rail li li a {
			padding-left: 2.875rem;
			background: none;
			color: var(--mute);
			line-height: 1.75rem;
		}
		.rail li li .reading {
			color: var(--ember);
			font-weight: 700;
		}
		article {
			padding-top: 1.25rem;
		}
		.measure {
			display: block;
			justify-self: end;
			margin-right: calc(var(--edge) * -0.6);
		}
	}
</style>
