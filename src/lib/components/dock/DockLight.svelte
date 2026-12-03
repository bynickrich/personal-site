<script lang="ts">
	import { emberLight } from './ember-light';

	/* The CSS gradient fallback shows until WebGL has drawn, and comes back if the context is lost. */
	let drawn = $state(false);
</script>

<div class={['light', { drawn }]} aria-hidden="true">
	<canvas {@attach emberLight((ok) => (drawn = ok))}></canvas>
</div>

<style>
	/* 520×72 at (-102, 38) in the Pencil Dock: centered, ember line 6px under the module. */
	.light {
		position: absolute;
		inset-block-start: 38px;
		inset-inline-start: 50%;
		translate: -50% 0;
		inline-size: 520px;
		block-size: 72px;
		z-index: -1;
		pointer-events: none;

		/* Drifts toward the lit key (Dock.svelte sets --glow-shift), trailing the LED.
		   It moves the drawn canvas; the shader doesn't redraw. */
		@media (prefers-reduced-motion: no-preference) {
			translate: calc(-50% + var(--glow-shift, 0px)) 0;
			transition: translate 450ms cubic-bezier(0.2, 0.8, 0.2, 1);
		}

		/* Static stand-in for the shader: hot core, ember bloom, deep haze. */
		background:
			radial-gradient(118px 1.5px at 50% 50%, #ffd0b8, #ff5a36 60%, transparent),
			radial-gradient(150px 5px at 50% 51%, rgb(255 90 54 / 0.55), transparent),
			radial-gradient(260px 18px at 50% 56%, rgb(200 50 26 / 0.22), transparent);

		&.drawn {
			background: none;
		}
	}

	canvas {
		inline-size: 100%;
		block-size: 100%;

		/* Before the first draw or after a lost context, Chrome can paint the canvas as
		   a white broken-image box. Keep it hidden until a draw succeeds. */
		.light:not(.drawn) & {
			visibility: hidden;
		}
	}
</style>
