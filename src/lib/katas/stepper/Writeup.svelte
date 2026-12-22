<h2>The roll</h2>
<p>
	Svelte’s <code>{'{#key}'}</code> swaps the digit instead of updating it, so the old one can leave while
	the new one arrives. Each digit has its own key: going from 10 to 11 only rolls the ones.
</p>
<p>With reduced motion on, it just changes.</p>
