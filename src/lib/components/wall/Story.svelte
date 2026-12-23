<script lang="ts">
	import { flushSync, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';

	import { SECTIONS, type Tone } from './content';
	import Name from './Name.svelte';
	import Ruler from './Ruler.svelte';
	import { isPart, siblings, type Chapter, type Figure, type Story } from './stories';
	import Tile from './Tile.svelte';

	interface Props {
		story: Story;
		link: (to: string) => string;
		tilt: number;
		/** True while the title is on its way to or from a tile. */
		flying: boolean;
		/** The live stepper can also be opened straight from Home. */
		fromHome?: boolean;
		page?: HTMLElement;
		/** The big tile at the top of a kata. */
		stage: Snippet;
	}
	let { story, link, tilt, flying, fromHome = false, page = $bindable(), stage }: Props = $props();

	const parent = $derived(SECTIONS.find(({ id }) => id === story.parent)?.title ?? '');
	const back = $derived(fromHome ? 'Home' : parent);
	/** Demos and pictures are numbered through the whole page, like figures in a book. */
	const numbers = $derived.by(() => {
		const all = story.chapters.flatMap((chapter) => [
			...(isPart(chapter.parts.demo) ? [chapter] : []),
			...(chapter.figures ?? [])
		]);
		return new Map<Chapter | Figure, number>(all.map((figure, index) => [figure, index + 1]));
	});

	/** The picture open at full size, if any. */
	let viewing = $state.raw<Figure>();
	let zooming = $state.raw<Figure>();
	let zoom: ViewTransition | undefined;

	// Don't leave the viewer or its transition attached when history takes us to another story.
	const mountPage: Attachment<HTMLElement> = (node) => {
		page = node;
		return () => {
			zoom?.skipTransition();
			if (page === node) page = undefined;
		};
	};

	const view = (figure?: Figure): void => {
		const viewer = page?.querySelector<HTMLDialogElement>(':scope > dialog');
		const update = (): void => {
			if (!viewer?.isConnected) return;
			if (!figure) viewer.close();
			// Mount the Close button before showModal chooses where focus goes.
			flushSync(() => (viewing = figure));
			if (figure) {
				viewer.showModal();
				viewer.scrollTop = 0;
			}
		};
		if (
			!document.startViewTransition ||
			prefersReducedMotion.current ||
			document.documentElement.dataset.move
		) {
			update();
			return;
		}

		// Only the selected thumbnail takes part. The name travels back on dismissal.
		flushSync(() => (zooming = figure ?? viewing));
		const transition = document.startViewTransition(update);
		zoom = transition;
		void transition.finished.then(() => {
			if (zoom !== transition) return;
			zooming = undefined;
			zoom = undefined;
		});
	};

	const TONES: Tone[] = ['paper', 'ink', 'next'];

	/** The ruler only shows here, so only here is it worth updating. */
	const wide = new MediaQuery('(min-width: 64rem)', true);
	let scrollY = $state(0);
	let innerHeight = $state(0);
	let topHeight = $state(0);
	let marks = $state<number[]>([]);
	let length = $state(1);
	const progress = $derived(Math.max(0, Math.min(1, scrollY / length)));
	const current = $derived(marks.findLastIndex((mark) => mark <= progress + 0.01));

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

	/** A chapter's tile shows its number until you get there, then slides over to its headline. */
	const reached = (index: number): boolean =>
		prefersReducedMotion.current ||
		!(index in marks) ||
		(marks[index] - progress) * length < innerHeight * 0.5;

	const areas = (rows: string[]): string => rows.map((row) => `"${row}"`).join(' ');
</script>

<svelte:window bind:scrollY bind:innerHeight />

{#snippet opener(id: string, title: string, line: string, tone: Tone, number?: number)}
	{const turned = $derived(number === undefined || reached(number - 1))}
	<div class="opener">
		<Tile area="lead-{id}" {tone}>
			<div class="window">
				<div class={['flip', { turned }]}>
					<span class="digit" aria-hidden="true">{number}</span>
					<p class="line">{line}</p>
				</div>
			</div>
			<h2>{title}</h2>
		</Tile>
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

<div class={['page', { zooming }]} {@attach mountPage}>
	<div class="top" bind:clientHeight={topHeight}>
		<Name
			text={back}
			href={link(fromHome ? 'home' : story.parent)}
			label="Back to {back}"
			as="landmark"
			{scale}
		/>
	</div>

	<nav class="rail" aria-label={parent}>
		<ol role="list">
			{#each siblings(story) as sibling, index (sibling.id)}
				{const here = $derived(sibling.id === story.id)}
				<li>
					<a
						href={link(sibling.id)}
						data-sveltekit-reset="false"
						aria-current={here ? 'page' : undefined}
					>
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
				{@render opener('idea', 'The idea', idea, 'next')}
				{#if code || note}
					<div class="body">
						{#if code}
							<div class="block ink code" data-turn="code">
								<pre>{code}</pre>
								<p class="tag">From my practice repo</p>
							</div>
						{/if}
						{#if note}<div class="block" data-turn="note"><p>{note}</p></div>{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#each story.chapters as chapter, index (chapter.id)}
			{const { text, demo, spec, code } = $derived(chapter.parts)}
			<section class="chapter" id={chapter.id}>
				<!-- Its own box, so the sticky opener stops beside the text and never slides over the figure. -->
				<div class="chapter-tiles">
					{@render opener(
						chapter.id,
						chapter.title,
						chapter.line ?? chapter.title,
						TONES[index % TONES.length],
						index + 1
					)}
					<div class="body">
						{#if chapter.draft}
							<div class="block draft">
								<p>{chapter.draft}</p>
								<p class="tag">Draft, only you can see this</p>
							</div>
						{/if}
						{#if isPart(text)}
							<div class="block prose" data-turn="{chapter.id}-text">{@render text(true)}</div>
						{/if}
						{#if isPart(code)}
							<div class="block ink code" data-turn="{chapter.id}-code">{@render code(true)}</div>
						{/if}
						{#if isPart(spec)}
							<div class="block" data-turn="{chapter.id}-spec">{@render spec(true)}</div>
						{/if}
					</div>
				</div>
				{#if isPart(demo)}
					<figure>
						<figcaption>
							<b>{numbers.get(chapter)}</b><span>{chapter.caption ?? chapter.title}</span>
						</figcaption>
						<div class="play">
							<Tile area="{chapter.id}-demo" tone={chapter.tones.demo} busy>
								{@render demo(true)}
							</Tile>
						</div>
					</figure>
				{/if}
				{#if chapter.figures?.length}
					<div class="gallery">
						{#each chapter.figures as figure (figure.src)}
							<figure class={['shot', figure.size ?? 'wide', { peek: figure.peek }]}>
								<figcaption><b>{numbers.get(figure)}</b><span>{figure.caption}</span></figcaption>
								<button
									type="button"
									class="frame"
									onclick={(event) => {
										// Pointer activation does not always focus the button. Give the dialog a return target.
										event.currentTarget.focus({ preventScroll: true });
										view(figure);
									}}
								>
									<img
										class={{ shared: zooming === figure && !viewing }}
										src={figure.src}
										alt={figure.alt}
										width={figure.width}
										height={figure.height}
										loading="lazy"
										decoding="async"
									/>
									<span class="open">{figure.peek ? 'See all of it' : 'Full size'}</span>
								</button>
							</figure>
						{/each}
					</div>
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

	<dialog
		class="viewer"
		closedby="any"
		aria-label={viewing?.caption}
		oncancel={(event) => {
			event.preventDefault();
			view();
		}}
		onkeydown={(event) => {
			// Escape closes the picture, not the page behind it.
			if (event.key === 'Escape') event.stopPropagation();
		}}
	>
		{#if viewing}
			<div class="tools"><button type="button" onclick={() => view()}>Close</button></div>
			<img
				class={{ shared: !!zooming }}
				src={viewing.src}
				alt={viewing.alt}
				width={viewing.width}
				height={viewing.height}
			/>
			<p>{viewing.caption}</p>
		{/if}
	</dialog>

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
		font-weight: 700;
		letter-spacing: -0.05em;
		line-height: 0.95;
	}
	h1:focus {
		outline: none;
	}
	.page .summary {
		max-width: 38rem;
		margin: 1rem 0 1.5rem;
		color: var(--dim);
		font-size: 1.25rem;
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

	/* The wall, stacked downwards: a colour tile that stays with you, and what it's about beside it. */
	.chapter-tiles,
	.chapter {
		display: grid;
		gap: var(--gap);
		margin-top: clamp(2.5rem, 8vh, 4.5rem);
		scroll-margin-top: calc(var(--strip) + var(--gap));
	}
	.chapter > .chapter-tiles {
		margin-top: 0;
	}
	.opener {
		aspect-ratio: 3 / 2;
	}
	.window {
		position: absolute;
		inset: var(--pad) var(--pad) 3.25rem;
		overflow: clip;
	}
	.flip {
		height: 200%;
		transition: transform 620ms cubic-bezier(0.1, 0.9, 0.2, 1);
	}
	.flip.turned {
		transform: translateY(-50%);
	}
	.digit,
	.opener .line {
		display: block;
		height: 50%;
	}
	.digit {
		font-family: 'Departure Mono', monospace;
		font-size: 108cqmin;
		letter-spacing: -0.04em;
		line-height: 0.64;
		text-indent: -0.06em;
	}
	.page .opener .line {
		max-width: 12em;
		font-size: clamp(1.625rem, 10.4cqmin, 3rem);
		font-weight: 700;
		letter-spacing: -0.04em;
		line-height: 1;
		text-wrap: balance;
	}
	.page .opener h2 {
		position: absolute;
		inset: auto var(--pad) var(--pad);
		max-width: none;
		font-size: 1rem;
		line-height: 1.25rem;
		letter-spacing: -0.01em;
	}

	.body {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: var(--gap);
	}
	.block {
		flex: 1 0 auto;
		padding: calc(var(--pad) * 1.25);
		background: var(--face);
	}
	.block + .block {
		flex-grow: 0;
	}
	.block.ink {
		background: var(--ink);
	}
	.block.draft {
		background: none;
		box-shadow: inset 0 0 0 1px var(--face);
		font-size: 1.25rem;
	}
	.code {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 2rem;
	}
	.page .code :global(pre) {
		max-height: none;
		font-size: 0.875rem;
		line-height: 1.6;
	}
	.page .tag {
		color: var(--dim);
		font-size: 1rem;
		font-weight: 700;
	}

	figure {
		margin: 0;
	}
	/* A number and its name: the same pair as the list on the left. */
	figcaption {
		display: flex;
		background: var(--face);
		font-weight: 600;
		line-height: 1.5rem;
	}
	figcaption b {
		width: 2.75rem;
		flex: none;
		padding-block: 0.625rem;
		background: var(--ember);
		color: var(--ink);
		font:
			1.25rem/1.5rem 'Departure Mono',
			monospace;
		text-align: center;
	}
	figcaption span {
		padding: 0.625rem var(--pad);
	}
	/* Pictures sit on a twelve column grid, so two, three or four can share a row. */
	.gallery {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: var(--gap);
	}
	.shot.wide,
	.shot.half {
		grid-column: span 2;
	}
	.frame {
		display: block;
		position: relative;
		width: 100%;
		padding: 0;
		border: 0;
		background: var(--face);
		cursor: zoom-in;
	}
	.frame img {
		display: block;
		width: 100%;
		height: auto;
	}
	.peek .frame {
		aspect-ratio: 16 / 10;
		overflow: clip;
	}
	.peek .frame img {
		height: 100%;
		object-fit: cover;
		object-position: top;
	}
	.open {
		position: absolute;
		right: 0.75rem;
		bottom: 0.75rem;
		padding: 0.25rem 0.625rem;
		background: var(--ink);
		color: var(--paper);
		font-size: 0.875rem;
		font-weight: 600;
		opacity: 0;
		transition: opacity 160ms;
	}
	.peek .open,
	.frame:hover .open,
	.frame:focus-visible .open {
		opacity: 1;
	}
	.frame:focus-visible {
		outline: 3px solid var(--paper);
		outline-offset: 3px;
	}

	.viewer {
		width: min(100vw - 2rem, 90rem);
		max-width: none;
		max-height: calc(100dvh - 2rem);
		padding: 0;
		border: 0;
		background: var(--ground);
		color: var(--paper);
	}
	.viewer::backdrop {
		background: rgb(0 0 0 / 0.8);
	}
	.viewer .tools {
		position: sticky;
		top: 0;
		display: flex;
		justify-content: end;
		padding: 0.5rem;
		background: var(--ground);
	}
	.viewer button {
		padding: 0.375rem 0.875rem;
		border: 0;
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	.viewer img {
		display: block;
		width: auto;
		max-width: 100%;
		height: auto;
		margin-inline: auto;
	}
	.viewer p {
		padding: 0.75rem 1rem 1rem;
		color: var(--dim);
	}

	/* Leave the page in place while only the picture changes size. */
	.zooming,
	.zooming .top {
		view-transition-name: none;
	}
	.zooming .top :global(a) {
		/* The landmark is named inline for navigation. */
		view-transition-name: none !important;
	}
	.shared {
		view-transition-name: picture;
	}
	:global {
		:root:has(.page.zooming):not([data-move])::view-transition-group(*) {
			animation-delay: 0s;
			animation-duration: 340ms;
		}
		:root:has(.page.zooming):not([data-move])::view-transition-old(root) {
			display: block;
			animation: vt-out 240ms both;
		}
		/* Use the full picture throughout so a cropped preview can reveal its lower edge. */
		::view-transition-old(picture),
		::view-transition-new(picture) {
			height: 100%;
			object-fit: cover;
			object-position: top;
			animation: none;
		}
		:root:has(.viewer[open])::view-transition-old(picture),
		:root:not(:has(.viewer[open]))::view-transition-new(picture) {
			display: none;
		}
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
		font-size: 1.125rem;
		line-height: 1.6;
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
			font-size: 1.125rem;
			font-weight: 700;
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
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:not(.alone) > .opener {
			position: sticky;
			top: calc(var(--strip) + var(--gap));
			grid-column: span 2;
			align-self: start;
			aspect-ratio: 1;
		}
		.alone > .opener {
			aspect-ratio: 3;
		}
		.body {
			grid-column: span 4;
		}
		figure {
			grid-column: 1 / -1;
		}
		.gallery {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.shot.wide {
			grid-column: span 12;
		}
		.shot.half {
			grid-column: span 6;
		}
		.shot.third {
			grid-column: span 4;
		}
		.shot.quarter {
			grid-column: span 3;
		}
		/* Two lines of caption, so pictures that share a row start level. */
		.shot:not(.wide) figcaption {
			min-height: 4.25rem;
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
