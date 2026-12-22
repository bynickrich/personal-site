<!--
	A plan drawing of one DataPoint intersection: N Jordan St and Seminary Rd, AM peak hour.
	The northbound approach is traced in ember and draws itself in. Borrowed from the sheets study.
-->
<svg viewBox="0 0 1000 560" fill="none" aria-hidden="true">
	<defs>
		<marker
			id="plan-head"
			viewBox="0 0 10 10"
			refX="7"
			refY="5"
			markerWidth="9"
			markerHeight="9"
			orient="auto-start-reverse"
		>
			<path d="M0 0 L8 5 L0 10" stroke="var(--ember)" stroke-width="1.6" />
		</marker>
		<marker
			id="plan-quiet"
			viewBox="0 0 10 10"
			refX="7"
			refY="5"
			markerWidth="7"
			markerHeight="7"
			orient="auto-start-reverse"
		>
			<path d="M0 0 L8 5 L0 10" stroke="var(--line)" stroke-width="1.4" />
		</marker>
	</defs>
	<g class="soft">
		<path d="M20 32 h24 M32 20 v24 M956 32 h24 M968 20 v24" />
		<path d="M20 528 h24 M32 516 v24 M956 528 h24 M968 516 v24" />
	</g>
	<g transform="translate(200,40)">
		<g class="kerb">
			<path d="M240 0 V136 A24 24 0 0 1 216 160 H0" />
			<path d="M360 0 V136 A24 24 0 0 0 384 160 H600" />
			<path d="M240 480 V304 A24 24 0 0 0 216 280 H0" />
			<path d="M360 480 V304 A24 24 0 0 1 384 280 H600" />
		</g>
		<g class="soft">
			<path d="M298 0 V132 M302 0 V132 M298 308 V480 M302 308 V480" />
			<path d="M0 218 H212 M0 222 H212 M388 218 H600 M388 222 H600" />
		</g>
		<g class="soft dashed">
			<path d="M270 0 V132 M330 0 V132 M270 308 V480 M330 308 V480" />
			<path d="M0 190 H212 M0 250 H212 M388 190 H600 M388 250 H600" />
		</g>
		<g class="soft" marker-end="url(#plan-quiet)">
			<path d="M270 40 V112" />
			<path d="M560 190 H408" />
			<path d="M40 250 H192" />
		</g>
		<text x="230" y="60" text-anchor="end">SB 518</text>
		<text x="560" y="150" text-anchor="end">WB 604</text>
		<text x="40" y="318">EB 731</text>

		<g class="trace" marker-end="url(#plan-head)">
			<path pathLength="1" d="M330 470 V20" />
			<path pathLength="1" d="M346 470 V318 Q346 266 400 266 H586" />
			<path pathLength="1" d="M314 470 V300 C314 228 290 204 236 204 H14" />
		</g>
		<circle cx="330" cy="470" r="5" fill="var(--ember)" />
		<g class="count">
			<text x="350" y="44">642</text>
			<text x="586" y="252" text-anchor="end">214</text>
			<text x="44" y="190">186</text>
		</g>
	</g>
	<g transform="translate(910,96)" class="north">
		<path d="M0 -26 L9 10 L0 3 L-9 10 Z" />
		<text x="0" y="32" text-anchor="middle">N</text>
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	path {
		stroke-width: 1.2;
	}
	.kerb path {
		stroke: var(--dim);
		stroke-width: 1.6;
	}
	.soft path {
		stroke: var(--line);
	}
	.dashed path {
		stroke-dasharray: 10 10;
	}
	.north path {
		stroke: var(--dim);
	}
	text {
		fill: var(--mute);
		font-family: var(--mono, 'Departure Mono', monospace);
		font-size: 15px;
		letter-spacing: 0.04em;
	}
	.count text {
		fill: var(--ember);
		font-size: 26px;
	}
	.trace path {
		stroke: var(--ember);
		stroke-width: 3;
		stroke-dasharray: 1;
		animation: draw 1.4s cubic-bezier(0.1, 0.9, 0.2, 1) 0.3s backwards;
	}
	.trace path:nth-child(2) {
		animation-delay: 0.5s;
	}
	.trace path:nth-child(3) {
		animation-delay: 0.7s;
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.trace path {
			animation: none;
		}
	}
</style>
