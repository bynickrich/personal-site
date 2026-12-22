<script lang="ts">
	const LINES = Array.from({ length: 9 }, (_, step) => {
		const at = step * 12.5;
		const point = (u: number, v: number): string =>
			`${((u - v) * 0.866 + 87).toFixed(1)} ${((u + v) * 0.5 + 1).toFixed(1)}`;
		return `M${point(at, 0)}L${point(at, 100)}M${point(0, at)}L${point(100, at)}`;
	}).join('');
</script>

<svg viewBox="0 0 174 102" aria-hidden="true"><path d={LINES} /></svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: calc(100% - 2.5rem);
	}
	path {
		fill: none;
		stroke: var(--mute);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
</style>
