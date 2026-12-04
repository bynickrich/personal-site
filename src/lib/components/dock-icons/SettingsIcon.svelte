<script module lang="ts">
	import { springEasing } from './spring';

	export type SettingsIconName = 'sound' | 'motion' | 'light' | 'dark' | 'auto';

	const SPRING = springEasing(380, 26);
</script>

<script lang="ts">
	interface Props {
		icon: SettingsIconName;
		/**
		 * The control's state, not hover: Sound on, Reduce motion on, or the theme
		 * segment that is selected.
		 */
		active?: boolean;
		size?: number | string;
	}

	let { icon, active = false, size = 16 }: Props = $props();

	const px = $derived(typeof size === 'number' ? `${size}px` : size);
	/** Toggles spring both ways; theme segments ease out when deselected. */
	const toggle = $derived(icon === 'sound' || icon === 'motion');

	/** Keeps one-shot keyframes (thump, rock, cycle) from playing on first render. */
	let ready = $state(false);
	$effect(() => {
		const id = requestAnimationFrame(() => (ready = true));
		return () => cancelAnimationFrame(id);
	});
</script>

<span
	class="k"
	class:on={active}
	class:toggle
	class:ready
	style:--spring={SPRING.easing}
	style:--sd="{SPRING.durationMs}ms"
	style:width={px}
	style:height={px}
>
	<svg class="ico {icon}" viewBox="0 0 24 24" aria-hidden="true">
		{#if icon === 'sound'}
			<g class="spk"><path d="M4 9.4h3.3l4.2-3.9v13l-4.2-3.9H4z" /></g>
			<path class="w1" d="M15 9.3a3.8 3.8 0 0 1 0 5.4" />
			<path class="w2" d="M17.7 6.6a7.6 7.6 0 0 1 0 10.8" />
			<path class="x" d="m15.4 9.6 4.8 4.8m0-4.8-4.8 4.8" />
		{:else if icon === 'motion'}
			<path class="t2" d="M13.23 17.7A5.5 5.5 0 1 1 6.3 10.77" />
			<path class="t1" d="M16.73 14.2A5.5 5.5 0 1 1 9.8 7.27" />
			<circle class="lead" cx="15" cy="9" r="5.5" />
		{:else if icon === 'light'}
			<g class="sun">
				<circle class="core" cx="12" cy="12" r="4" />
				<path
					class="rays"
					d="M18.8 12h2.5M2.7 12h2.5M12 18.8v2.5M12 2.7v2.5M16.81 16.81l1.77 1.77M5.42 5.42l1.77 1.77M7.19 16.81l-1.77 1.77M16.81 7.19l1.77-1.77"
				/>
			</g>
		{:else if icon === 'dark'}
			<path class="moon" d="M20 14.6A8.6 8.6 0 1 1 9.4 4a7.6 7.6 0 0 0 10.6 10.6z" />
			<path
				class="star s1 fill"
				d="M17.4 2.9Q17.4 5.2 19.7 5.2Q17.4 5.2 17.4 7.5Q17.4 5.2 15.1 5.2Q17.4 5.2 17.4 2.9Z"
			/>
			<path
				class="star s2 fill"
				d="M20.6 8.1Q20.6 9.6 22.1 9.6Q20.6 9.6 20.6 11.1Q20.6 9.6 19.1 9.6Q20.6 9.6 20.6 8.1Z"
			/>
		{:else}
			<circle cx="12" cy="12" r="8.5" />
			<path class="half fill" d="M12 3.5a8.5 8.5 0 0 1 0 17z" />
		{/if}
	</svg>
</span>

<style>
	.k {
		--d: 160ms;
		--e: ease-out;
		display: inline-block;
		color: currentColor;
	}
	.k.on,
	.k.toggle {
		--d: var(--sd);
		--e: var(--spring);
	}
	.ico {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ico :global(*) {
		transform-box: view-box;
		transition:
			transform var(--d) var(--e) var(--dl, 0ms),
			opacity var(--d) var(--e) var(--dl, 0ms);
	}
	.fill {
		fill: currentColor;
		stroke: none;
	}
	.k:not(.ready) .ico :global(*) {
		animation: none !important;
	}

	/* Sound: × drops away, speaker thumps, waves ripple out */
	.sound .spk {
		transform-origin: 7px 12px;
	}
	.sound .w1,
	.sound .w2 {
		transform-origin: 11.5px 12px;
		opacity: 0;
		transform: scale(0.4);
	}
	.sound .x {
		transform-origin: 17.8px 12px;
	}
	.on .sound .w1 {
		opacity: 1;
		transform: none;
		--dl: 40ms;
	}
	.on .sound .w2 {
		opacity: 1;
		transform: none;
		--dl: 110ms;
	}
	.on .sound .x {
		opacity: 0;
		transform: scale(0.3);
	}
	.on .sound .spk {
		animation: thump 300ms ease-out;
	}
	.k:not(.on) .sound .x {
		--dl: 60ms;
	}
	@keyframes thump {
		40% {
			transform: scale(1.12);
		}
	}

	/* Reduce motion: trails fold into the lead circle, which settles centred */
	.on .motion .t1 {
		opacity: 0;
		transform: translate(3.5px, -3.5px);
	}
	.on .motion .t2 {
		opacity: 0;
		transform: translate(7px, -7px);
		--dl: 50ms;
	}
	.on .motion .lead {
		transform: translate(-3px, 3px);
		--dl: 90ms;
	}
	.k:not(.on) .motion .t1 {
		--dl: 60ms;
	}
	.k:not(.on) .motion .t2 {
		--dl: 110ms;
	}

	/* Light: an eighth turn while the rays flare */
	.light .sun,
	.light .rays,
	.light .core {
		transform-origin: 12px 12px;
	}
	.on .light .sun {
		transform: rotate(45deg);
	}
	.on .light .rays {
		animation: burst 420ms ease-out;
	}
	.on .light .core {
		animation: pop 380ms ease-out;
	}
	@keyframes burst {
		35% {
			transform: scale(1.22);
		}
	}
	@keyframes pop {
		40% {
			transform: scale(0.8);
		}
	}

	/* Dark: the moon rocks into place and two stars twinkle on */
	.dark .moon {
		transform-origin: 12px 12px;
	}
	.dark .star {
		transform-box: fill-box;
		transform-origin: center;
		opacity: 0;
		transform: scale(0);
	}
	.on .dark .moon {
		animation: rock 520ms ease-in-out;
	}
	.on .dark .s1 {
		opacity: 1;
		transform: none;
		--dl: 140ms;
	}
	.on .dark .s2 {
		opacity: 1;
		transform: none;
		--dl: 230ms;
	}
	@keyframes rock {
		35% {
			transform: rotate(-20deg);
		}
		70% {
			transform: rotate(6deg);
		}
	}

	/* Auto: the dark half sweeps one full turn */
	.auto .half {
		transform-origin: 12px 12px;
	}
	.on .auto .half {
		animation: cycle calc(var(--sd) * 1.3) var(--spring);
	}
	@keyframes cycle {
		to {
			transform: rotate(360deg);
		}
	}

	/* State icons still change state under reduced motion, just instantly. Follows
	   the dock's Reduce motion switch (--motion, see global.css), with the system
	   setting as a fallback for browsers without style queries. */
	@media (prefers-reduced-motion: reduce) {
		.ico :global(*) {
			transition-duration: 0s !important;
			transition-delay: 0s !important;
			animation: none !important;
		}
	}

	@container style(--motion: reduce) {
		.ico :global(*) {
			transition-duration: 0s !important;
			transition-delay: 0s !important;
			animation: none !important;
		}
	}
</style>
