<script lang="ts">
	import { roles } from '../about/content';
	import { BEATS } from './content';
	import type { Story } from './stories';

	let { story }: { story: Story } = $props();
</script>

<article aria-labelledby="title-{story.id}">
	<h1 id="title-{story.id}" tabindex="-1">{story.title}</h1>
	{#if story.parent === 'ai'}
		<p class="intro">
			Five messages I sent while working with AI on this site, and what changed after each one.
		</p>
		{#each BEATS as beat, i (beat.title)}
			<section>
				<h2><span>0{i + 1}</span> {beat.title}</h2>
				<div>
					<blockquote>“{beat.said}”</blockquote>
					<p>{beat.then}</p>
				</div>
			</section>
		{/each}
	{:else}
		<p class="intro">
			I started out designing software at Allegion. Today I work on the components other designers
			and engineers use to build their products.
		</p>
		<section>
			<h2><span>2024 — Present</span>Project Management Institute</h2>
			<div>
				<h3>Design Engineer</h3>
				<p>
					I build Catalyst, PMI’s design system. A color choice in Figma becomes a token in our
					theme package, then a value a React component can use in light and dark modes.
				</p>
			</div>
		</section>
		{#each roles as role (role.id)}
			<section>
				<h2><span>{role.years}</span>{role.org.split(' · ')[0]}</h2>
				<div>
					<h3>{role.title}</h3>
					<p>{role.summary}</p>
				</div>
			</section>
		{/each}
	{/if}
</article>

<style>
	article {
		padding: clamp(1.25rem, 5cqw, 3.75rem);
	}
	h1 {
		max-width: 16ch;
		font-size: clamp(2.25rem, 9cqw, 5rem);
		line-height: 1;
		letter-spacing: -0.06em;
		text-wrap: balance;
	}
	h1:focus {
		outline: none;
	}
	p {
		max-width: 54ch;
		color: var(--dim);
		font-size: clamp(1.0625rem, 2cqw, 1.25rem);
		line-height: 1.55;
		margin-top: 1rem;
	}
	.intro {
		max-width: 45ch;
		font-size: clamp(1.125rem, 2.5cqw, 1.625rem);
		margin-bottom: 5cqw;
		line-height: 1.4;
	}
	section {
		border-top: 1px solid var(--line);
		display: grid;
		grid-template-columns: 28% 1fr;
		gap: 5cqw;
		padding-block: clamp(1.75rem, 5cqw, 3.5rem);
	}
	h2 {
		font-size: clamp(1.0625rem, 2.5cqw, 1.5rem);
		line-height: 1.2;
		letter-spacing: -0.025em;
	}
	span {
		display: block;
		color: var(--ember);
		font:
			1rem 'Departure Mono',
			monospace;
		letter-spacing: 0;
		margin-bottom: 0.6rem;
	}
	blockquote,
	h3 {
		margin: 0;
		font-size: clamp(1.5rem, 3.75cqw, 2.625rem);
		letter-spacing: -0.038em;
		line-height: 1.12;
		font-weight: 600;
		text-wrap: pretty;
	}
	@container (width < 38rem) {
		section {
			grid-template-columns: 1fr;
		}
		span {
			display: inline-block;
			margin: 0 0.75rem 0 0;
		}
	}
</style>
