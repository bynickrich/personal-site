<script lang="ts">
	import portrait from '#lib/assets/about-portrait.jpg';
	import { fitMono } from '#lib/components/about/fit-mono.js';
	import { History, formatSpan } from '#lib/components/about/history.svelte.js';
	import { LapReplay, SECTOR_TIMES, formatLap } from '#lib/components/about/lap-replay.svelte.js';
	import { Shield, SEGMENTS } from '#lib/components/about/shield.svelte.js';
	import { tilt } from '#lib/components/about/tilt.js';
	import { YearTicker } from '#lib/components/about/year-ticker.svelte.js';
	import { pressable } from '#lib/components/dock/pressable.js';
	import Icon from '#lib/components/icon/Icon.svelte';
	import type { IconName } from '#lib/components/icon/Icon.svelte';

	/* Pencil "About — Desktop / Tablet / Mobile". Copy is verbatim from the design. */

	const commits = [
		{
			hash: 'a3f9c21',
			type: 'feat(work)',
			message: 'shipping Catalyst 2.0 components, one package at a time',
			age: '2h ago'
		},
		{
			hash: '7be0d4e',
			type: 'chore(home)',
			message: 'based in Greater Indianapolis, working remote',
			age: 'pinned'
		},
		{
			hash: 'c41f8aa',
			type: 'perf(desk)',
			message: 're-lubed the switches on the QK Alice Duo',
			age: '3d ago'
		},
		{ hash: 'e92d17b', type: 'fix(sleep)', message: 'dad of one — player 2 loading', age: 'wip' }
	];

	const currentTags = ['Multi-brand tokens', 'Radix / Shadcn', 'Isolated packages', 'Fumadocs'];

	/*
	 * Past roles fade as they recede, as in Pencil (75% → 45%). Dates, places and
	 * summaries from Nick's LinkedIn profile, tightened for the page.
	 */
	const roles = [
		{
			id: 'pmi-ds',
			years: '2023 — 2024',
			title: 'Product Designer, Design Systems',
			org: 'PMI · Contract — lead designer on next-gen Catalyst',
			flag: 'Catalyst',
			fade: 0.75,
			start: '2023-07',
			end: '2024-09',
			place: 'Remote',
			summary:
				'Lead designer for the next-gen Catalyst design system. Built a shared design language with developers on React, Tailwind CSS and Radix UI, and introduced a composable Figma library so product designers could shape it to their own projects.'
		},
		{
			id: 'allegion-zentra',
			years: '2022 — 2023',
			title: 'Senior UI Designer',
			org: 'Allegion · Zentra brand, web & mobile; company-wide DS',
			flag: 'Zentra',
			fade: 0.75,
			start: '2022-02',
			end: '2023-07',
			summary:
				"The designer behind Zentra's brand, web and mobile platform for multifamily access control. Led visual design for the Digital Product Design team, mentored designers and oversaw a design system for the whole company."
		},
		{
			id: 'quality-counts',
			years: '2021 — 2022',
			title: 'UI/UX Designer',
			org: 'Quality Counts · DataPoint SaaS + Cardinal design system',
			flag: 'DataPoint',
			fade: 0.75,
			start: '2021-09',
			end: '2022-07',
			summary:
				"Rebuilt the DataPoint SaaS product around a new brand and a design system made to grow. Shaped features for city engineers and transportation departments through to launch, and helped stand up the company's software team."
		},
		{
			id: 'thermo-fisher',
			years: '2021',
			title: 'UX Designer',
			org: 'Thermo Fisher Scientific · Contract — PCR software to web, Komodo DS',
			flag: 'Komodo',
			fade: 0.7,
			start: '2021-06',
			end: '2021-10',
			summary:
				'Moved legacy desktop software for COVID-19 PCR testing to the web. Worked with the internal design team on Komodo, a cross-platform design system, and guided the move from Sketch to Figma.'
		},
		{
			id: 'amazon',
			years: '2021',
			title: 'UX Designer',
			org: 'Amazon · Contract — AWS Fintech P&L forecasting tool',
			flag: 'AWS',
			fade: 0.65,
			start: '2021-01',
			end: '2021-06',
			summary:
				'Designed an internal tool for AWS Fintech that forecasts profit and loss for every AWS service, so teams can fund and staff for changing customer needs quickly.'
		},
		{
			id: 'wells-fargo',
			years: '2020 — 2021',
			title: 'Senior Visual Designer, Design Systems',
			org: 'Wells Fargo · Contract — commercial design system v3',
			flag: 'WF DS v3',
			fade: 0.6,
			start: '2020-09',
			end: '2021-01',
			summary:
				"Worked on version three of Wells Fargo's commercial design system, built for inclusivity, accessibility and scale, with Sketch libraries for both web and embedded systems."
		},
		{
			id: 'okcoin',
			years: '2020',
			title: 'Product Designer',
			org: 'OKCoin · purchase & swap flows, multi-region DS research',
			flag: 'OKCoin',
			fade: 0.55,
			start: '2020-03',
			end: '2020-07',
			place: 'San Francisco Bay Area',
			summary:
				'Streamlined the purchase and swap flows with product owners, guided designers on a shared design system, and researched what a multilingual, multi-regional system would take.'
		},
		{
			id: 'allegion-phoenix',
			years: '2018 — 2020',
			title: 'Product Designer II',
			org: 'Allegion · created Phoenix, the first Allegion design system',
			flag: 'Phoenix',
			fade: 0.5,
			start: '2018-07',
			end: '2020-03',
			place: 'Carmel, Indiana',
			summary:
				"Created Phoenix, Allegion's first design system, and worked across product teams to bring design thinking into how they built. Advised leadership on the shift from a manufacturing mindset to a technology-driven one."
		},
		{
			id: 'allegion-origin',
			years: '2016 — 2018',
			title: 'Product Designer',
			org: 'Allegion · co-founded digital product design; first web standards',
			flag: 'Origin',
			fade: 0.45,
			start: '2016-05',
			end: '2018-07',
			place: 'Carmel, Indiana',
			summary:
				"Co-founded Allegion's digital product design team and its interface and experience practice. Led projects on the Rapid Response and Innovation team, and wrote the company's first digital web standards."
		}
	] as const;

	const tools = ['Figma / Pencil', 'React', 'Svelte', 'TypeScript', 'CSS'];

	const sectors = [
		{ name: 'S1', delta: '−0.084', gain: true },
		{ name: 'S2', delta: '+0.112', gain: false },
		{ name: 'S3', delta: '−0.031', gain: true }
	].map((sector, i) => ({ ...sector, time: SECTOR_TIMES[i].toFixed(3) }));

	const keycaps = ['T', 'H', 'O', 'C', 'K'];

	const segmentIds = Array.from({ length: SEGMENTS }, (_, i) => i);

	/* Hover toys from the design's annotations. */
	const ticker = new YearTicker(2024);
	const lap = new LapReplay();
	const shield = new Shield();
	const history = new History();

	/* Player 2: each hover ticks the bar forward 1%, never quite done. */
	let loaded = $state(68);

	/* Timers and frames stop with the page. */
	const teardown = () => () => {
		ticker.dispose();
		lap.dispose();
		shield.dispose();
		history.dispose();
	};

	const shieldStats: { icon: IconName; label: string }[] = [
		{ icon: 'crosshair', label: 'K/D 1.42' },
		{ icon: 'users', label: 'Co-op · Legendary' },
		{ icon: 'rotate-ccw', label: 'Recharge 2.1s' }
	];
</script>

<svelte:head>
	<title>About - NR</title>
	<meta
		name="description"
		content="Nick Richardson is a design engineer at PMI leading Catalyst 2.0. Ten years from product design to shipping the system in code."
	/>
</svelte:head>

<!-- The serif word and a mono copy share one cell; hover only cross-fades them. -->
{#snippet swap(word: string, after: string)}
	<!-- nowrap keeps the trailing comma on the word's line. -->
	<span class="swap-word"
		><span class="swap" {@attach fitMono}
			><span class="serif">{word}</span><span class="mono" aria-hidden="true">{word}</span></span
		>{after}</span
	>
{/snippet}

<div class="about" {@attach teardown}>
	<!-- 01 — Intro -->
	<section class="intro" aria-labelledby="about-title">
		<!-- Pencil sets two spaces either side of the dot. -->
		<p class="eyebrow intro-eyebrow">01 — About &nbsp;·&nbsp; Nick Richardson</p>

		<div class="intro-row">
			<div class="intro-copy">
				<h1 id="about-title">
					Half {@render swap('designer', ',')} half {@render swap('engineer', ',')} fully obsessed with
					the seam between them.
				</h1>
				<p class="lede">
					I'm a design engineer at PMI, where I lead Catalyst 2.0 — the multi-brand design system
					behind PMI and Infinity. I sketch in Pencil, ship in React and Svelte, and care a lot
					about the forty milliseconds between a click and a response.
				</p>
				<p class="headline-note label" aria-hidden="true">
					<span class="tick"></span>Hover: “designer” / “engineer” swap serif ↔ mono
				</p>
			</div>

			<figure class="portrait" {@attach tilt()}>
				<div class="frame">
					<img
						src={portrait}
						alt="Nick's desk at night, lit by a warm lamp"
						width="1200"
						height="1800"
					/>
				</div>
				<figcaption class="label">
					<span>Fig. 01 — At the desk</span>
					<span aria-hidden="true">Cursor → parallax tilt</span>
				</figcaption>
			</figure>
		</div>

		<div class="log">
			<div class="log-header label">
				<span>&gt; git log --author=nick --oneline</span>
				<span class="faint">HEAD → life/main</span>
			</div>
			<ol class="commits">
				{#each commits as commit (commit.hash)}
					<li class="commit">
						<span class="hash">{commit.hash}</span>
						<span class="type">{commit.type}</span>
						<span class="message">{commit.message}</span>
						<span class="age faint">{commit.age}</span>
					</li>
				{/each}
			</ol>
		</div>
	</section>

	<!-- 02 — Career -->
	<section class="career" aria-labelledby="career-title">
		<header class="section-header">
			<div class="section-heading">
				<p class="eyebrow">02 — The path</p>
				<h2 id="career-title">From pushing pixels<br /> to shipping the system.</h2>
			</div>
			<p class="section-intro">
				I started as a designer who kept opening the inspector. Somewhere along the way the handoff
				disappeared — now the design and the code are the same artifact.
			</p>
		</header>

		<div class="history">
			<ol class="timeline">
				<li
					class="role current"
					onpointerenter={() => ticker.run()}
					onpointerleave={() => ticker.stop()}
				>
					<div class="year">
						<span
							><span class="visually-hidden">2024 — Now</span><span aria-hidden="true"
								>2024 — {ticker.end}</span
							></span
						>
						<span class="tenure" aria-hidden="true"></span>
					</div>
					<span class="rail" aria-hidden="true"></span>
					<div class="role-content">
						<h3>Design Engineer</h3>
						<p class="org">PMI · Project Management Institute</p>
						<p class="span-meta label">{formatSpan('2024-09')} · United States</p>
						<p class="role-body">
							Leading Catalyst 2.0 — a multi-brand design system serving PMI and Infinity. Radix and
							Shadcn primitives composed into isolated, rolling-release packages, documented in
							Fumadocs.
						</p>
						<ul class="tags label">
							{#each currentTags as tag (tag)}
								<li>{tag}</li>
							{/each}
						</ul>
					</div>
					<p class="annotation current-note" aria-hidden="true">
						↳ hover: row expands,<br />&nbsp; year ticks up 2023 → NOW,<br />&nbsp; ember line fills
						to tenure
					</p>
				</li>
				{#each roles as role (role.id)}
					{@const open = history.isOpen(role.id)}
					<li
						class={['role', 'past', open && 'open']}
						style:--fade={role.fade}
						onpointerenter={(event) => history.enter(role.id, event)}
						onpointerleave={() => history.leave(role.id)}
					>
						<div class="year"><span>{role.years}</span></div>
						<span class="rail" aria-hidden="true"></span>
						<div class="role-content">
							<h3>
								<button
									type="button"
									class="role-toggle"
									aria-expanded={open}
									aria-controls="role-{role.id}"
									onclick={() => history.toggle(role.id)}
								>
									{role.title}<span
										class={['toggle-icon', history.isPinned(role.id) && 'pinned']}
										aria-hidden="true"
									></span>
								</button>
							</h3>
							<p class="org">{role.org}</p>
							<div class="details" id="role-{role.id}" inert={!open}>
								<div class="details-inner">
									<p class="span-meta label">
										{formatSpan(role.start, role.end)}{'place' in role ? ` · ${role.place}` : ''}
									</p>
									<p class="details-body">{role.summary}</p>
								</div>
							</div>
						</div>
						<span class="flag" aria-hidden="true">{role.flag}</span>
					</li>
				{/each}
			</ol>
			<p class="annotation" aria-hidden="true">
				↳ hover or tap a role for the story · click keeps it open
			</p>
		</div>

		<div class="toolbox">
			<h3 class="eyebrow">Toolbox</h3>
			<ul class="tools">
				{#each tools as tool (tool)}
					<li>{tool}</li>
				{/each}
			</ul>
			<p class="annotation" aria-hidden="true">↳ hover: tool lifts, others dim to 40%</p>
		</div>
	</section>

	<!-- 03 — Off the clock -->
	<section class="offclock" aria-labelledby="offclock-title">
		<header class="section-header wide">
			<div class="section-heading">
				<p class="eyebrow">03 — Off the clock</p>
				<h2 id="offclock-title">What fills the<br /> other hours.</h2>
			</div>
			<p class="section-intro">
				Four things that keep me curious when the laptop's closed — each one quietly shaping how I
				think about systems, feedback and feel.
			</p>
		</header>

		<div class="interests row-one">
			<article class="interest family" onpointerenter={() => (loaded = Math.min(loaded + 1, 99))}>
				<p class="meta"><span class="eyebrow">A</span><Icon name="heart" /></p>
				<h3>Dad of one,<br /> with one more on the way.</h3>
				<p class="body narrow">
					Bedtime stories, block towers and the best kind of chaos. Soon to be a two-player game.
				</p>
				<div class="meter loader">
					<div class="meter-labels label">
						<span class="strong">Player 2 loading…</span>
						<span>{`${loaded}%\u00a0 · ETA spring`}</span>
					</div>
					<div
						class="track"
						role="progressbar"
						aria-label="Player 2 loading"
						aria-valuenow={loaded}
						aria-valuemin="0"
						aria-valuemax="100"
					>
						<span class="fill" style:inline-size="{loaded}%"></span>
					</div>
					<div class="slots label">
						<span class="slot"><Icon name="user-round" size={12} />P1 · Ready</span>
						<span class="slot joining"
							><Icon name="loader" size={12} class="spin" />P2 · Joining</span
						>
					</div>
				</div>
				<p class="annotation" aria-hidden="true">
					↳ hover: bar ticks forward 1% and the P2 spinner speeds up
				</p>
			</article>

			<article
				class="interest f1"
				onpointerenter={() => lap.run()}
				onpointerleave={() => lap.stop()}
			>
				<p class="meta"><span class="eyebrow">B</span><Icon name="flag" /></p>
				<h3>Lights out<br /> and away.</h3>
				<p class="body">
					Card-carrying Max Verstappen fan. Press ⇧ + 1 anywhere on this site and the Wilhelmus
					starts playing — full volume, no apologies. Simply lovely.
				</p>
				<dl class="lap">
					<div class="lap-row">
						<dt class="label">Lap 52/57</dt>
						<dd class="lap-time">
							<span class="visually-hidden">1:18.734</span>
							<span aria-hidden="true">{formatLap(lap.clock)}</span>
						</dd>
					</div>
					{#each sectors as sector, i (sector.name)}
						<div
							class={[
								'sector',
								lap.replaying && i < lap.done && 'flash',
								lap.replaying && i >= lap.done && 'pending'
							]}
						>
							<dt class="label">{sector.name}</dt>
							<dd>
								<span>{sector.time}</span>
								<span class={{ gain: sector.gain }}>{sector.delta}</span>
							</dd>
						</div>
					{/each}
				</dl>
				<p class="annotation" aria-hidden="true">
					↳ hover: sectors flash purple→green as a lap replays
				</p>
			</article>
		</div>

		<div class="interests row-two">
			<article class="interest keyboards">
				<p class="meta"><span class="eyebrow">C</span><Icon name="keyboard" /></p>
				<h3>Thock, tuned<br /> by hand.</h3>
				<p class="body">
					Daily driver: a QK Alice Duo. Lubed switches, foam mods, keycaps I can't justify. Typing
					should feel as good as it sounds.
				</p>
				<div class="keycaps" role="group" aria-label="Keycaps: press one for a thock">
					{#each keycaps as key (key)}
						<button type="button" class={['keycap', key === 'H' && 'lit']} {@attach pressable}>
							{key}
						</button>
					{/each}
				</div>
				<p class="annotation" aria-hidden="true">
					↳ hover: keycap sinks 3px, legend lights ember · click: plays a thock
				</p>
			</article>

			<article class="interest halo">
				<p class="meta"><span class="eyebrow">D</span><Icon name="shield" /></p>
				<h3>Respawning<br /> in three…</h3>
				<p class="body narrower">
					Couch co-op on Legendary since the LAN-party days. Still the gold standard for game feel.
				</p>
				<div class="meter shield">
					<button
						type="button"
						class="shield-trigger"
						onpointerenter={() => shield.drain()}
						onclick={() => shield.respawn()}
					>
						<span class="meter-labels label">
							<span class="strong">
								{shield.countdown !== null
									? 'Shields · Down'
									: shield.full
										? 'Shields · Full'
										: 'Shields · Recharging'}
							</span>
							<span class="ember">Respawn 00:0{shield.countdown ?? 3}</span>
						</span>
						<span class="segments" aria-hidden="true">
							{#each segmentIds as id (id)}
								<span class={shield.segment(id)}></span>
							{/each}
						</span>
					</button>
					<span class="visually-hidden" role="status">
						{shield.countdown !== null ? `Respawning in ${shield.countdown}` : ''}
					</span>
					<ul class="stats label">
						{#each shieldStats as stat (stat.label)}
							<li><Icon name={stat.icon} size={12} />{stat.label}</li>
						{/each}
					</ul>
				</div>
				<p class="annotation" aria-hidden="true">
					↳ hover: segments drain then refill left→right · click: 3-2-1 respawn count
				</p>
			</article>
		</div>

		<footer class="signoff">
			<p>That's the human behind the systems.</p>
			<a class="contact label" href="mailto:hello@bynickrich.com">
				Say hello — hello@bynickrich.com
				<Icon name="arrow-up-right" />
			</a>
		</footer>
	</section>
</div>

<style>
	/*
	 * Rules are inset box-shadows, not borders: Pencil strokes sit inside the box,
	 * so they add no height and the rows measure exactly as designed.
	 *
	 * Pencil "About — Desktop" (1440), "About — Tablet" (768), "About — Mobile"
	 * (390). Phones are the base; md (768) is the tablet frame, lg (1024) the
	 * desktop one. The page grid gives the frames' 1200 / 688 / 350 content; the
	 * column lines come from the layout (ColumnGrid). Section spacing is tighter
	 * than the frames (112 / 96 / 80px between sections instead of 192 / 144 / 128).
	 */
	.about {
		/* Pencil overlay-04 / 06 / 08 / 10. */
		--rule-soft: light-dark(#18181b14, #ffffff0f);
		--rule: light-dark(#18181b14, #ffffff14);
		--rule-strong: light-dark(#18181b1a, #ffffff1a);
		/* Pencil segment-icon-off: the "↳ hover" annotations. */
		--hint: light-dark(#7a7770, #6f6d68);
		--ease: cubic-bezier(0.2, 0.8, 0.2, 1);

		grid-column: 1 / -1;
	}

	/* ---- Shared type ---- */
	.eyebrow {
		color: var(--color-ember);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}

	.label {
		color: var(--color-text-muted);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1px;
		text-transform: uppercase;
	}

	/* The design's interaction notes, set as part of the page. */
	.annotation {
		color: var(--hint);
		font: 400 10px/16px var(--font-mono);
		letter-spacing: 0.5px;
	}

	.faint {
		color: var(--color-text-faint);
	}

	.strong {
		color: var(--color-text);
	}

	.ember {
		color: var(--color-ember);
	}

	h2 {
		font-size: 2.5rem;
		line-height: 1;
		letter-spacing: -1px;

		@media (width >= 768px) {
			font-size: 3.5rem;
			letter-spacing: -1.5px;
		}

		@media (width >= 1024px) {
			font-size: 4rem;
		}
	}

	section {
		display: flex;
		flex-direction: column;
	}

	/* Career: 752 + 64 + intro. Off the clock ("wide"): 792 + 24 + intro. */
	.section-header {
		display: flex;
		flex-direction: column;
		gap: 24px;

		@media (width >= 1024px) {
			flex-direction: row;
			align-items: end;
			gap: 64px;

			&.wide {
				gap: 24px;
			}
		}
	}

	.section-heading {
		display: flex;
		flex-direction: column;
		gap: 24px;

		@media (width >= 1024px) {
			flex: 0 1 752px;

			.wide & {
				flex-basis: 792px;
			}
		}
	}

	.section-intro {
		flex: 1;
		color: var(--color-text-soft);
		line-height: 1.5;
	}

	/* ---- 01 Intro ---- */
	/* Measured from the wordmark (layout), which ends 48 / 56 / 48px down: the
	   eyebrow lands at 96 / 136 / 120px, as in Pencil. */
	.intro {
		gap: 32px;
		padding-block: 48px 40px;

		@media (width >= 768px) {
			gap: 40px;
			padding-block: 80px 48px;
		}

		@media (width >= 1024px) {
			gap: 48px;
			padding-block: 72px 56px;
		}
	}

	.intro-eyebrow {
		letter-spacing: 1px;
	}

	.intro-row {
		display: grid;
		gap: 24px;

		@media (width >= 768px) {
			gap: 40px;
		}

		@media (width >= 1024px) {
			grid-template-columns: minmax(0, 752fr) minmax(0, 384fr);
			gap: 64px;
		}
	}

	.intro-copy {
		display: flex;
		flex-direction: column;
		gap: 32px;
	}

	h1 {
		font-size: 2.75rem;
		line-height: 1.09;
		letter-spacing: -1px;

		@media (width >= 768px) {
			font-size: 4rem;
			line-height: 1;
		}

		@media (width >= 1024px) {
			font-size: 5rem;
		}
	}

	/*
	 * Hover: "designer" / "engineer" swap serif ↔ mono. Both copies share one grid
	 * cell and only cross-fade, so the line never reflows; fit-mono.ts sizes the
	 * mono copy to the serif word's width (0.5em until it runs).
	 */
	.swap-word {
		white-space: nowrap;
	}

	.swap {
		display: inline-grid;
		align-items: baseline;
		justify-items: start;

		> * {
			grid-area: 1 / 1;
		}

		.mono {
			font-family: var(--font-mono);
			font-size: 0.5em;
			letter-spacing: 0;
			white-space: nowrap;
			opacity: 0;
		}

		&:hover {
			.serif {
				opacity: 0;
			}

			.mono {
				opacity: 1;
			}
		}
	}

	@container style(--motion: full) {
		.swap > * {
			transition: opacity 160ms var(--ease);
		}
	}

	.lede {
		color: var(--color-text-soft);
		font-size: 1rem;
		line-height: 1.5;

		@media (width >= 768px) {
			font-size: 1.125rem;
			line-height: 1.78;
		}

		@media (width >= 1024px) {
			max-inline-size: 620px;
		}
	}

	/* Headline Annotation: an ember tick, then the note (wraps at 300px on phones). */
	.headline-note {
		display: flex;
		gap: 8px;
		align-items: start;
		max-inline-size: 324px;
		font-size: 10px;

		@media (width >= 768px) {
			align-items: center;
			max-inline-size: none;
		}

		.tick {
			flex: none;
			inline-size: 16px;
			block-size: 1px;
			background: var(--color-ember);
		}
	}

	.portrait {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin: 0;

		.frame {
			overflow: hidden;
			block-size: 400px;
			border: 1px solid var(--rule-strong);
			border-radius: 4px;

			@media (width >= 768px) {
				block-size: 440px;
			}

			@media (width >= 1024px) {
				block-size: 504px;
			}
		}

		img {
			display: block;
			inline-size: 100%;
			block-size: 100%;
			object-fit: cover;
		}

		figcaption {
			display: flex;
			flex-direction: column;
			gap: 8px;
			font-size: 10px;

			@media (width >= 768px) {
				flex-direction: row;
				justify-content: space-between;
			}
		}
	}

	/* Cursor parallax (tilt.ts): the frame tilts toward the cursor and the photo
	   drifts the other way inside it. */
	@container style(--motion: full) {
		.portrait {
			perspective: 900px;

			.frame {
				transform: rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg));
				transition: transform 400ms var(--ease);
			}

			img {
				scale: 1.06;
				translate: var(--shift-x, 0) var(--shift-y, 0);
				transition: translate 400ms var(--ease);
			}
		}
	}

	/* Life Log */
	.log {
		padding-block: 24px 8px;
		box-shadow:
			inset 0 1px var(--rule),
			inset 0 -1px var(--rule);
	}

	.log-header {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-block-end: 16px;

		@media (width >= 640px) {
			flex-direction: row;
			justify-content: space-between;
		}
	}

	.commits {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Phones stack each commit; tablet 64 / 96 columns, desktop 156 / 156. Pencil's
	   phone frame centres the short fields, which reads as a slip: they stay left. */
	.commit {
		display: grid;
		gap: 8px;
		padding-block: 16px;
		box-shadow: inset 0 1px var(--rule);
		color: var(--color-text-muted);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1px;

		@media (width >= 768px) {
			grid-template-columns: 64px 96px minmax(0, 1fr) auto;
			align-items: center;
			gap: 24px;
			padding-block: 8px;
		}

		@media (width >= 1024px) {
			grid-template-columns: 156px 156px minmax(0, 1fr) auto;
			gap: 48px;
		}
	}

	.hash {
		color: var(--color-ember);
	}

	.message {
		color: var(--color-text);
		font: 400 15px/24px var(--font-sans);
		letter-spacing: 0;
	}

	/* ---- 02 Career ---- */
	.career {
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

	.timeline {
		margin: 0;
		padding: 0;
		list-style: none;
		box-shadow: inset 0 1px var(--rule);
	}

	/*
	 * Rows: phones stack (no rail); tablet year 104 · rail 24 · content · flag 72;
	 * desktop year 156 · rail 54 · content 768 (666 for the current role) · flag
	 * or annotation.
	 */
	.role {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding-block: 24px;
		box-shadow: inset 0 -1px var(--rule);
		opacity: var(--fade, 1);
		transition: opacity 200ms var(--ease);

		&:last-child {
			box-shadow: none;
		}

		&:hover {
			opacity: 1;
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

		&.current {
			padding-block: 32px;
			transition:
				opacity 200ms var(--ease),
				padding-block 300ms var(--ease);

			@media (width >= 768px) {
				grid-template-columns: 104px 24px minmax(0, 1fr);
				row-gap: 16px;
				padding-block: 40px;

				/* Hover: the row opens up a little. */
				&:hover {
					padding-block: 48px;
				}
			}

			@media (width >= 1024px) {
				grid-template-columns: 156px 54px minmax(0, 666px) minmax(140px, 1fr);
			}
		}
	}

	.year {
		display: flex;
		flex-direction: column;
		gap: 6px;
		color: var(--color-text-muted);
		font: 400 11px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;

		.current & {
			color: var(--color-ember);
		}
	}

	/* Progress Track: ember filled to tenure (84 of 120). */
	.tenure {
		inline-size: min(100%, 120px);
		block-size: 2px;
		background: linear-gradient(var(--color-ember), var(--color-ember)) 0 / 70% 100% no-repeat
			var(--rule-strong);
	}

	/* Hover: the line refills to tenure as the year ticks up. */
	@container style(--motion: full) {
		.current:hover .tenure {
			animation: tenure 700ms var(--ease) both;
		}
	}

	@keyframes tenure {
		from {
			background-size: 0 100%;
		}
	}

	/* Rail: a 7px ring centred in a 24px row; the current role's node is a solid 10px. */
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

		.current & {
			inline-size: 10px;
			block-size: 10px;
			margin-block-start: 7px;
			border: 0;
			background: var(--color-ember);
		}
	}

	.role-content {
		display: flex;
		flex-direction: column;
		gap: 8px;

		h3 {
			color: var(--color-text-muted);
			font-size: 1.5rem;
			font-style: italic;
			line-height: 1.333;

			@media (width >= 768px) {
				font-size: 1.75rem;
				line-height: 1.142;
			}
		}

		.current & {
			gap: 16px;

			h3 {
				color: var(--color-text);
				font-size: 2.125rem;
				font-style: normal;
				line-height: 1.176;

				@media (width >= 768px) {
					font-size: 2.75rem;
					line-height: 1.272;
				}
			}
		}
	}

	.org {
		color: var(--color-text-muted);
		font-size: 0.875rem;
		line-height: 1.714;

		.current & {
			color: var(--color-text-soft);
		}
	}

	.role-body {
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

	/* The current role's note: under the content on tablet, its own column on desktop. */
	.current-note {
		/* Pencil breaks it into three lines; keep them whole. */
		white-space: nowrap;

		@media (width >= 768px) {
			grid-column: 3;
		}

		@media (width >= 1024px) {
			grid-column: 4;
			grid-row: 1;
		}
	}

	.flag {
		color: var(--color-text-faint);
		font: 400 9px/16px var(--font-mono);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}

	/* History: the timeline and its note. */
	.history {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	/* "Sep 2024 — Present · 2 yrs 4 mos · United States" */
	.span-meta {
		font-size: 10px;
		letter-spacing: 1.5px;

		.current & {
			color: var(--color-ember);
		}
	}

	/*
	 * Past roles are disclosures: the title is the button, stretched over the
	 * whole row so anywhere is a tap target. Open rows come up to full strength
	 * and their details (dates, place, summary) slide down.
	 */
	.past {
		position: relative;

		&.open {
			opacity: 1;

			h3 {
				color: var(--color-text);
			}
		}

		&:has(.role-toggle:focus-visible) {
			outline: 2px solid var(--color-focus);
			outline-offset: 4px;
		}
	}

	.role-toggle {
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

		&::after {
			content: '';
			position: absolute;
			inset: 0;
		}

		&:focus-visible {
			outline: none;
		}
	}

	/* A plus that turns to a minus once the row is pinned open. */
	.toggle-icon {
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
			transition: rotate 200ms var(--ease);
		}

		&.pinned::after {
			rotate: 0deg;
		}

		.open & {
			color: var(--color-ember);
		}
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

	@container style(--motion: full) {
		.details {
			transition:
				grid-template-rows 280ms var(--ease),
				opacity 200ms var(--ease);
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

	.details-body {
		max-inline-size: 620px;
		color: var(--color-text-soft);
		font-size: 0.9375rem;
		line-height: 1.6;
	}

	/* Toolbox: hover lifts one tool, the others dim to 40%. */
	.toolbox {
		display: flex;
		flex-direction: column;
		gap: 24px;

		@media (width >= 768px) {
			gap: 16px;

			/* Pencil's label box is a tool line tall (32px), text at the top. */
			.eyebrow {
				block-size: 32px;
			}
		}

		@media (width >= 1024px) {
			flex-direction: row;
			align-items: center;
			gap: 48px;

			.eyebrow {
				flex: 0 0 54px;
			}

			.annotation {
				flex: 1;
			}
		}
	}

	.tools {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
		font: 400 1.75rem/1.142 var(--font-serif);

		@media (width >= 768px) {
			flex-flow: row wrap;
			gap: 16px 32px;
		}

		@media (width >= 1024px) {
			flex: 0 1 768px;
			column-gap: 40px;
		}

		li {
			transition:
				opacity 200ms var(--ease),
				translate 200ms var(--ease);
		}

		&:has(li:hover) li:not(:hover) {
			opacity: 0.4;
		}

		li:hover {
			translate: 0 -3px;
		}
	}

	/* ---- 03 Off the clock ---- */
	.offclock {
		gap: 40px;
		padding-block: 40px 48px;

		@media (width >= 768px) {
			padding-block: 48px 64px;
		}

		@media (width >= 1024px) {
			gap: 48px;
			padding-block: 56px 64px;
		}
	}

	.interests {
		display: flex;
		flex-direction: column;
		gap: 48px;
		padding-block-start: 16px;

		@media (width >= 768px) {
			gap: 40px;
			padding-block-start: 24px;
		}

		@media (width >= 1024px) {
			flex-direction: row;
			gap: 64px;
		}
	}

	/* Row Two sits flush on tablet and steps in 104px on desktop. */
	.row-two {
		@media (width >= 768px) {
			padding-block-start: 0;
		}

		@media (width >= 1024px) {
			padding: 24px 0 0 104px;
		}
	}

	.interest {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 24px;
		min-inline-size: 0;
		padding-block-start: 24px;
		box-shadow: inset 0 1px var(--rule-strong);

		h3 {
			font-size: 1.875rem;
			line-height: 1.333;
			letter-spacing: -1px;

			@media (width >= 768px) {
				font-size: 2.25rem;
			}
		}

		@media (width >= 1024px) {
			&.family {
				flex: 0 1 752px;
			}

			&.keyboards {
				flex: 0 1 548px;
			}
		}
	}

	.meta {
		display: flex;
		gap: 8px;
		align-items: center;
		color: var(--color-icon);
	}

	.body {
		color: var(--color-text-soft);
		font-size: 0.9375rem;
		line-height: 1.6;

		@media (width >= 768px) {
			&.narrow {
				max-inline-size: 460px;
			}

			&.narrower {
				max-inline-size: 440px;
			}
		}
	}

	.meter {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-block-start: 8px;

		&.loader {
			@media (width >= 768px) {
				max-inline-size: 520px;
			}
		}
	}

	.meter-labels {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		letter-spacing: 1.5px;
	}

	.track {
		block-size: 8px;
		overflow: hidden;
		border-radius: 3px;
		background: var(--rule);
	}

	.fill {
		display: block;
		block-size: 100%;
		border-radius: 3px;
		background: var(--color-ember);
		transition: inline-size 300ms var(--ease);
	}

	.slots {
		display: flex;
		gap: 16px;
		color: var(--color-text-soft);
		font-size: 10px;
		letter-spacing: 1.5px;
	}

	.slot {
		display: inline-flex;
		gap: 8px;
		align-items: center;

		&.joining {
			color: var(--color-ember);
		}
	}

	/* The P2 spinner turns slowly, faster on hover. Only with motion on. */
	@container style(--motion: full) {
		.slot :global(.spin) {
			animation: spin 2.4s linear infinite;
		}

		.family:hover .slot :global(.spin) {
			animation-duration: 0.8s;
		}
	}

	@keyframes spin {
		to {
			rotate: 1turn;
		}
	}

	/* Lap timer */
	.lap {
		margin: 0;
		padding-block-start: 8px;

		dd {
			margin: 0;
		}
	}

	.lap-row {
		display: flex;
		align-items: end;
		justify-content: space-between;
		padding-block-end: 16px;
		box-shadow: inset 0 -1px var(--rule-strong);

		dt {
			letter-spacing: 1.5px;
		}
	}

	.lap-time {
		font: 400 32px/40px var(--font-mono);
		font-variant-numeric: tabular-nums;
		letter-spacing: -1px;
	}

	.sector {
		display: flex;
		justify-content: space-between;
		padding-block: 8px;
		box-shadow: inset 0 -1px var(--rule-soft);

		dt {
			letter-spacing: 1.5px;
		}

		dd {
			display: flex;
			gap: 24px;
			font: 400 13px/16px var(--font-mono);
			letter-spacing: 0.5px;

			span:last-child {
				color: var(--color-text-muted);
			}

			.gain {
				color: var(--color-ember);
			}
		}

		/* Replay (lap-replay.svelte.ts): sectors still to run sit dim; each one
		   flashes purple (fastest overall), then green (personal best) as the
		   clock passes it, and settles back. */
		&.pending dd {
			opacity: 0.35;
		}

		&.flash dd span {
			animation: sector-flash 900ms steps(1, end) both;
		}
	}

	@keyframes sector-flash {
		0% {
			color: light-dark(#6d28d9, #c084fc);
		}

		45% {
			color: light-dark(#166534, #4ade80);
		}
	}

	/* Keycaps: raised like the dock keys (H sits sunk and lit); hover sinks 3px
	   and lights the legend; pressed (pressable) bottoms out with a thock. */
	.keycaps {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding-block-start: 8px;
	}

	.keycap {
		--key-top: light-dark(#f7f5f1, #34343a);
		--key-bottom: light-dark(#e6e2da, #25252a);

		display: grid;
		place-items: center;
		inline-size: 56px;
		block-size: 56px;
		padding: 0;
		border: 1px solid var(--rule-soft);
		border-radius: 10px;
		background: linear-gradient(var(--key-top), var(--key-bottom));
		box-shadow: 0 4px 6px light-dark(#3a2c1f2e, #00000052);
		color: var(--color-text);
		font: 400 16px/24px var(--font-mono);
		cursor: pointer;
		appearance: none;
		transition:
			translate 120ms var(--ease),
			box-shadow 120ms var(--ease),
			color 120ms var(--ease);

		&.lit,
		&:hover {
			--key-top: light-dark(#e3d3c8, #1a1a1e);
			--key-bottom: light-dark(#eee5dd, #202024);

			box-shadow: 0 1px 2px light-dark(#5a2a1a47, #00000080);
			color: var(--color-ember);
		}

		&:hover {
			translate: 0 3px;
		}

		&:global([data-pressed]) {
			translate: 0 4px;
			box-shadow: inset 0 2px 6px light-dark(#5a2a1a59, #000000a6);
		}

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 3px;
		}
	}

	/* Shield meter (shield.svelte.ts): hover drains and refills, click respawns. */
	.shield-trigger {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		text-align: start;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 4px;
		}
	}

	.segments {
		display: flex;
		gap: 4px;

		span {
			flex: 1;
			block-size: 8px;
			border-radius: 1px;
			background: var(--rule);
			transition: background-color 80ms linear;
		}

		.full {
			background: var(--color-text-soft);
		}

		.charging {
			background: var(--color-ember);
		}
	}

	.stats {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 10px;
		letter-spacing: 1.5px;

		@media (width >= 768px) {
			flex-flow: row wrap;
			gap: 8px 24px;
		}

		li {
			display: inline-flex;
			gap: 8px;
			align-items: center;
			white-space: nowrap;
		}

		:global(svg) {
			color: var(--color-icon);
		}
	}

	/* Sign-off: stacked until desktop, then the line (792) with the link beside it. */
	.signoff {
		display: flex;
		flex-direction: column;
		gap: 24px;
		padding-block-start: 48px;
		box-shadow: inset 0 1px var(--rule-strong);

		@media (width >= 768px) {
			gap: 32px;
		}

		@media (width >= 1024px) {
			flex-direction: row;
			align-items: end;
			gap: 24px;
		}

		p {
			font: italic 400 2rem/1.25 var(--font-serif);
			letter-spacing: -1px;

			@media (width >= 768px) {
				font-size: 2.5rem;
				line-height: 1.2;
			}

			@media (width >= 1024px) {
				flex: 0 1 792px;
			}
		}
	}

	.contact {
		display: inline-flex;
		flex: none;
		gap: 8px;
		align-items: center;
		align-self: start;
		padding-block-end: 8px;
		box-shadow: inset 0 -1px var(--color-ember);
		color: var(--color-text);
		letter-spacing: 1.5px;
		text-decoration: none;

		@media (width >= 1024px) {
			align-self: end;
		}

		:global(svg) {
			color: var(--color-ember);
			transition: translate 200ms var(--ease);
		}

		&:hover :global(svg) {
			translate: 2px -2px;
		}

		&:focus-visible {
			outline: 2px solid var(--color-focus);
			outline-offset: 4px;
		}
	}

	/* Reduced motion, from the system or the dock's switch (global.css --motion). */
	@container style(--motion: reduce) {
		.role,
		.tools li,
		.fill,
		.keycap,
		.segments span,
		.contact :global(svg) {
			transition: none;
		}
	}
</style>
