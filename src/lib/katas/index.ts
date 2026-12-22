import type { Component } from 'svelte';

/**
 * Drop-in slots. Nothing to register:
 *   katas/<id>/Kata.svelte     replaces the poster on its page
 *   katas/<id>/writeup/*.svelte  one file per chapter of the write-up. Copy ./_template to start
 *
 * The bend draws extra copies of a tile as it rounds the corner, so keep a kata's state in a
 * `state.svelte.ts` beside it. Then every copy shows the same thing. See ./stepper.
 */
export interface KataProps {
	/** False for copies in the bend. Skip ids, radio names and live regions there. */
	live: boolean;
	/** Stop automatic motion without disabling the controls. */
	paused?: boolean;
}

const components = import.meta.glob<Component<KataProps>>('./*/Kata.svelte', {
	eager: true,
	import: 'default'
});
export const kataComponent = (id: string): Component<KataProps> | undefined =>
	components[`./${id}/Kata.svelte`];
