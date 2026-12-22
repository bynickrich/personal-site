<!-- The Zentra mark, redrawn as strokes so it stays sharp at any size and can draw itself. -->
<svg
	viewBox="150 134 794 794"
	fill="none"
	stroke="currentColor"
	stroke-width="53"
	stroke-linecap="round"
	aria-hidden="true"
>
	{#each ['M188 172H643C787 172 905 290 905 434V583', 'M188 278H628C726 278 796 362 780 460L759 583', 'M188 384H587C650 384 686 448 656 503L613 583', 'M905 676H506C443 676 407 610 437 555L480 476', 'M905 782H466C368 782 298 698 313 600L335 476', 'M905 888H450C306 888 188 770 188 626V476'] as d (d)}
		<path {d} pathLength="1" />
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	@media (prefers-reduced-motion: no-preference) {
		path {
			stroke-dasharray: 1 1.2;
			animation: draw 900ms cubic-bezier(0.1, 0.9, 0.2, 1) backwards;
		}
		path:nth-child(3n + 2) {
			animation-delay: 70ms;
		}
		path:nth-child(3n) {
			animation-delay: 140ms;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1.1;
		}
	}
</style>
