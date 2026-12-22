import type { Component } from 'svelte';

/**
 * Drop-in slots. Nothing to register:
 *   katas/<id>/Kata.svelte     replaces the poster on the wall and the big tile on its page
 *   katas/<id>/Writeup.svelte  fills the write-up tile
 *
 * The bend draws extra copies of a tile as it rounds the corner, so keep a kata's state in a
 * `state.svelte.ts` beside it. Then every copy shows the same thing. See ./stepper.
 */
export interface KataProps {
	/** False for copies in the bend. Skip ids, radio names and live regions there. */
	live: boolean;
}

const components = import.meta.glob<Component<KataProps>>('./*/Kata.svelte', {
	eager: true,
	import: 'default'
});
const writeups = import.meta.glob<Component>('./*/Writeup.svelte', {
	eager: true,
	import: 'default'
});

export const kataComponent = (id: string): Component<KataProps> | undefined =>
	components[`./${id}/Kata.svelte`];
export const kataWriteup = (id: string): Component | undefined =>
	writeups[`./${id}/Writeup.svelte`];
