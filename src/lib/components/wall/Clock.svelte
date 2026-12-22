<script lang="ts">
	const format = new Intl.DateTimeFormat('en-US', {
		timeZone: 'America/Indiana/Indianapolis',
		hour: 'numeric',
		minute: '2-digit'
	});
	let now = $state(new Date());
	const time = $derived(format.format(now).split(/\s/u));

	const ticking = (): (() => void) => {
		now = new Date(); // The built page carries the time it was built.
		const timer = setInterval(() => (now = new Date()), 1000);
		return () => clearInterval(timer);
	};
</script>

<p {@attach ticking}><span>{time[0]}</span><small>{time[1]}</small></p>

<style>
	p {
		max-width: none;
		color: var(--paper);
		font-family: 'Departure Mono', monospace;
		font-size: min(24cqw, 62cqh);
		line-height: 1;
		white-space: nowrap;
	}
	small {
		margin-left: 0.4em;
		font-size: 0.4em;
	}
</style>
