<script lang="ts" module>
	export const title = 'How it went';
	export const line = 'It shipped, with a line of customers behind it.';
	export { text };
</script>

{#snippet text()}
	<p>
		The team released DataPoint 2.0, the capacity planner and Cardinal. Along the way I also made
		uploading and managing data easier to follow, and worked with the developers to build Intercom
		into the app, so new cities could get help while they got started.
	</p>
	<p>
		About 30 customers were waiting to start when I last spoke to Quality Counts. That tells you
		people wanted it. It doesn’t tell you how well it worked for them, and we didn’t measure that.
	</p>
	<h3>What I’d do next</h3>
	<p>
		Old traffic data is messy, and at the time Quality Counts staff imported it for each new city.
		Better tools for checking and cleaning that data would free them up for the customers.
	</p>
	<p>
		Every city also has its own DataPoint, at its own address. I proposed one shared DataPoint, so
		neighbouring cities could share data and work together. It was held back from 2.0 and went on
		the roadmap for 3.0.
	</p>
	<p>
		And as cities lean on it more, the one-station workspace needs another look. Keeping a few
		stations minimised along the bottom, or opening several in one window, would beat a stack of
		browser tabs.
	</p>
	<h3>What I took away</h3>
	<p>
		A tool for experts doesn’t have to be crowded. Progressive disclosure let novices and pros share
		one product: give people ways in and out from where they already are, and they find the detail
		they need without drowning in it.
	</p>
{/snippet}
