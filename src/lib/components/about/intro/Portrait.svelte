<script lang="ts">
	import portrait from '#lib/assets/about-portrait.jpg';

	import { tilt } from './tilt';
</script>

<figure class="portrait" {@attach tilt()}>
	<div class="frame">
		<img src={portrait} alt="Nick's desk at night, lit by a warm lamp" width="1200" height="1800" />
	</div>
	<figcaption class="label">
		<span>Fig. 01 — At the desk</span>
		<span aria-hidden="true">Cursor → parallax tilt</span>
	</figcaption>
</figure>

<style>
	.portrait {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin: 0;
	}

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

	/* Cursor parallax (tilt.ts): the frame tilts toward the cursor and the photo
	   drifts the other way inside it. */
	@container style(--motion: full) {
		.portrait {
			perspective: 900px;
		}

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
</style>
