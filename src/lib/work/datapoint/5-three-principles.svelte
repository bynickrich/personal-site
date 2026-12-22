<script lang="ts" module>
	export const title = 'Three principles';
	export const line = 'Native to the web. Minimal. Progressive disclosure.';
	export { text };
</script>

{#snippet text()}
	<p>
		Before designing screens, we agreed on what every screen and interaction should follow. The team
		came back to these whenever a decision got hard.
	</p>
	<h3>Native to the web</h3>
	<p>
		The old tools were desktop software. DataPoint should feel like it was made for a browser, and
		work on any computer with an internet connection.
	</p>
	<h3>Minimal</h3>
	<p>
		The traffic data is the star. The interface should melt away, and when it shows data, it should
		do it in an opinionated way that makes sense to anyone, whatever they know about traffic.
	</p>
	<h3>Progressive disclosure</h3>
	<p>
		We saw two patterns of use. Some people wanted to check a station and get out. Others wanted to
		dig into the data for an hour. So every view needed a way deeper, and an escape hatch: engineers
		could always export the data and crunch it themselves in Excel.
	</p>
{/snippet}
