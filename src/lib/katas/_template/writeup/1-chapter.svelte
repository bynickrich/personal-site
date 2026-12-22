<script lang="ts" module>
	// Copy this folder's writeup/ into src/lib/katas/<id>/ and rename the files.
	// The number sets the order. Export only the parts you need.
	export const title = 'Chapter title';
	export const line = 'The one thing to remember.';
	export const caption = 'What the demo shows';
	export { text, demo, spec, code };
</script>

{#snippet text()}
	<p>Write as much as you like. The page just gets longer.</p>
	<h3>A smaller heading</h3>
	<p>More.</p>
{/snippet}

{#snippet demo()}
	<button>Something to play with</button>
{/snippet}

{#snippet spec()}
	<h2>Feature name</h2>
	<p>What it does, and where it works today.</p>
{/snippet}

{#snippet code()}
	<pre>{`.thing { interpolate-size: allow-keywords; }`}</pre>
{/snippet}
