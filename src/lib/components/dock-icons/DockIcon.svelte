<script module lang="ts">
	import { springEasing } from './spring';

	export type DockIconName = 'home' | 'work' | 'about' | 'contact' | 'settings';

	const SPRING = springEasing(380, 26);
</script>

<script lang="ts">
	import { cubePath, createCubeSpin } from './cube';
	import type { CubeSpin } from './cube';

	interface Props {
		icon: DockIconName;
		/** Hover/focus state, owned by the parent key so a sweep can retarget it. */
		active?: boolean;
		size?: number | string;
	}

	let { icon, active = false, size = 24 }: Props = $props();

	let cube = $state(cubePath(0));
	let spin: CubeSpin | undefined;

	$effect(() => {
		if (icon !== 'work') return;
		spin = createCubeSpin((d) => (cube = d));
		return () => {
			spin?.destroy();
			spin = undefined;
		};
	});

	$effect(() => {
		if (active) spin?.on();
		else spin?.off();
	});

	const px = $derived(typeof size === 'number' ? `${size}px` : size);
</script>

<span
	class="k"
	class:on={active}
	style:--spring={SPRING.easing}
	style:--sd="{SPRING.durationMs}ms"
	style:width={px}
	style:height={px}
>
	<svg class="ico {icon}" viewBox="0 0 24 24" aria-hidden="true">
		{#if icon === 'home'}
			<g class="lift">
				<g class="house">
					<path d="M3.5 11.2 12 4l8.5 7.2" />
					<path d="M5.6 9.6v10.7h12.8V9.6" />
					<path d="M10 20.3v-5.1h4v5.1" />
				</g>
				<g class="door">
					<rect class="glow fill" x="6.6" y="3.4" width="10.8" height="17.1" />
					<path d="M4.8 20.5h14.4" />
					<path d="M6.6 20.5V3.4h10.8v17.1" />
					<path class="ltop" d="M6.6 3.4h10.8" />
					<path class="lbot" d="M6.6 20.5h10.8" />
					<path class="ledge" d="M17.4 3.4v17.1" />
					<circle class="knob fill" cx="15.4" cy="12.5" r=".95" />
				</g>
			</g>
		{:else if icon === 'work'}
			<g class="lift"><path d={cube} /></g>
		{:else if icon === 'about'}
			<g class="lift">
				<g class="tilt">
					<g class="bust">
						<circle cx="12" cy="8" r="3.4" />
						<path d="M5 20.5V20c0-3.3 3.1-5.6 7-5.6s7 2.3 7 5.6v.5" />
					</g>
					<g class="fig">
						<circle cx="12" cy="4.9" r="2.1" />
						<path d="M12 8.4v6.1M12 14.5l-2.9 6M12 14.5l2.9 6M12 9.7l-3.3 3.4" />
						<g class="arm"><g class="wave"><path d="m12 9.7 3.3 3.4" /></g></g>
					</g>
				</g>
			</g>
		{:else if icon === 'contact'}
			<g class="lift">
				<rect x="3" y="8.5" width="18" height="12" rx="1.8" />
				<path class="flap" d="M4.8 8.5 12 14l7.2-5.5" />
			</g>
		{:else}
			<g class="lift">
				<path d="M3 6h18M3 12h18M3 18h18" />
				<circle class="kn a fill" cx="15" cy="6" r="2.2" />
				<circle class="kn b fill" cx="8" cy="12" r="2.2" />
				<circle class="kn c fill" cx="13" cy="18" r="2.2" />
			</g>
		{/if}
	</svg>
</span>

<style>
	.k {
		--d: 160ms;
		--e: ease-out;
		display: inline-block;
		color: var(--dock-rest, #a8a59e);
		transition: color 140ms ease-out;
	}
	.k.on {
		--d: var(--sd);
		--e: var(--spring);
		color: var(--dock-ink, #f4f1ea);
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

	/* Home: the house becomes its front door, which swings open on its left hinge */
	.home .house {
		transform-origin: 12px 13px;
	}
	.home .door {
		transform-origin: 12px 20.5px;
		opacity: 0;
		transform: scale(0.7);
	}
	.home .glow {
		opacity: 0;
	}
	.home .ltop {
		transform-origin: 6.6px 3.4px;
	}
	.home .lbot {
		transform-origin: 6.6px 20.5px;
	}
	.home .ledge {
		transform-origin: 17.4px 11.95px;
	}
	.on .home .lift {
		transform: translateY(-1px);
	}
	.on .home .house {
		opacity: 0;
		transform: scale(0.8);
	}
	.on .home .door {
		opacity: 1;
		transform: none;
	}
	.on .home .ltop {
		transform: skewY(10deg) scaleX(-0.36);
	}
	.on .home .lbot {
		transform: skewY(-10deg) scaleX(-0.36);
	}
	.on .home .ledge {
		transform: translateX(-14.7px) scaleY(1.08);
	}
	.on .home .knob {
		transform: translateX(-11.97px);
	}
	.on .home .glow {
		opacity: 0.1;
	}
	.on .home :is(.ltop, .lbot, .ledge, .knob, .glow) {
		--dl: 90ms;
	}
	.k:not(.on) .home :is(.house, .door) {
		--dl: 70ms;
	}

	/* About: the bust stands up into a full figure and waves twice */
	.about .bust,
	.about .fig,
	.about .tilt {
		transform-origin: 12px 20.5px;
	}
	.about .fig {
		opacity: 0;
		transform: translateY(2.5px) scaleY(0.85);
	}
	.about .arm,
	.about .wave {
		transform-origin: 12px 9.7px;
	}
	.on .about .lift {
		transform: translateY(-1.5px);
	}
	.on .about .bust {
		opacity: 0;
		transform: translateY(-2px) scale(0.92);
	}
	.on .about .fig {
		opacity: 1;
		transform: none;
		--dl: 40ms;
	}
	.on .about .arm {
		transform: rotate(-70deg);
		--dl: 110ms;
	}
	.on .about .wave {
		animation: wave 440ms ease-in-out 440ms 2;
	}
	.on .about .tilt {
		animation: tilt 380ms ease-out;
	}
	@keyframes wave {
		50% {
			transform: rotate(-14deg);
		}
	}
	@keyframes tilt {
		45% {
			transform: rotate(-6deg);
		}
	}

	/* Contact: the envelope lifts and the flap folds open */
	.contact .flap {
		transform-origin: 12px 8.5px;
	}
	.on .contact .lift {
		transform: translateY(-2px);
	}
	.on .contact .flap {
		transform: scaleY(-1);
		--dl: 70ms;
	}

	/* Settings: knobs slide to the opposite ends of their tracks */
	.on .settings .lift {
		transform: translateY(-0.5px);
	}
	.on .settings .a {
		transform: translateX(-10px);
	}
	.on .settings .b {
		transform: translateX(11px);
		--dl: 30ms;
	}
	.on .settings .c {
		transform: translateX(-8px);
		--dl: 60ms;
	}

	/* The dock's Reduce motion switch (--motion, see global.css), with the system
	   setting as a fallback for browsers without style queries. */
	@media (prefers-reduced-motion: reduce) {
		.ico :global(*) {
			transform: none !important;
			animation: none !important;
		}
		.home .door,
		.about .fig {
			opacity: 0 !important;
		}
		.home .house,
		.about .bust {
			opacity: 1 !important;
		}
	}

	@container style(--motion: reduce) {
		.ico :global(*) {
			transform: none !important;
			animation: none !important;
		}
		.home .door,
		.about .fig {
			opacity: 0 !important;
		}
		.home .house,
		.about .bust {
			opacity: 1 !important;
		}
	}
</style>
