<script lang="ts" module>
	export const title = 'The roll';
	export const line = 'The old digit has to leave while the new one arrives.';
	export { text, code };
</script>

{#snippet text()}
	<p>
		Normally Svelte updates the text in place, so there’s only ever one digit and nothing to
		animate.
		<code>{'{#key}'}</code> swaps the element instead. For a moment both exist, and each can move.
	</p>
	<p>Each digit has its own key. Going from 10 to 11 only rolls the ones.</p>
	<p>With reduced motion on, it just changes.</p>
{/snippet}

{#snippet code()}
	<pre>{`{#key digit}
	<span
		in:fly={{ y: '100%' }}
		out:fly={{ y: '-100%' }}
	>
		{digit}
	</span>
{/key}`}</pre>
{/snippet}
