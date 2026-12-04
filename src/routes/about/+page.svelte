<script lang="ts">
	import Career from '#lib/components/about/career/Career.svelte';
	import Intro from '#lib/components/about/intro/Intro.svelte';
	import OffTheClock from '#lib/components/about/off-the-clock/OffTheClock.svelte';
</script>

<svelte:head>
	<title>About - NR</title>
	<meta
		name="description"
		content="Nick Richardson is a design engineer at PMI leading Catalyst 2.0. Ten years from product design to shipping the system in code."
	/>
</svelte:head>

<!-- Pencil "About — Desktop / Tablet / Mobile". -->
<div class="about">
	<Intro />
	<Career />
	<OffTheClock />
</div>

<style>
	/*
	 * Pencil "About — Desktop" (1440), "About — Tablet" (768), "About — Mobile"
	 * (390). Phones are the base; md (768) is the tablet frame, lg (1024) the
	 * desktop one. The page grid gives the frames' 1200 / 688 / 350 content; the
	 * column lines come from the layout (ColumnGrid). Section spacing is tighter
	 * than the frames (112 / 96 / 80px between sections instead of 192 / 144 / 128).
	 *
	 * Rules are inset box-shadows, not borders: Pencil strokes sit inside the box,
	 * so they add no height and the rows measure exactly as designed. The sections
	 * inherit these.
	 */
	.about {
		/* Pencil overlay-04 / 06 / 08 / 10. */
		--rule-soft: light-dark(#18181b14, #ffffff0f);
		--rule: light-dark(#18181b14, #ffffff14);
		--rule-strong: light-dark(#18181b1a, #ffffff1a);
		--ease: cubic-bezier(0.2, 0.8, 0.2, 1);

		grid-column: 1 / -1;
	}
</style>
