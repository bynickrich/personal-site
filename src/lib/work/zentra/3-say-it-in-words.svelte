<script lang="ts" module>
	export const title = 'Say it in words';
	export const line = 'People shouldn’t have to learn your icons.';
	export { text };
</script>

{#snippet text()}
	<p>
		Zentra grew out of an older web product. In recorded sessions, property staff didn’t recognise
		several of its navigation icons, or know that the menu could open. And property managers change
		jobs often, so whoever is using it is often new to it.
	</p>
	<p>
		We rebuilt it one section at a time, starting with the navigation. I simplified it, turned the
		most common actions into labelled buttons, added a way to switch between properties and moved
		the profile controls somewhere predictable. Labels take more room, but nobody has to decode
		them.
	</p>
	<p>
		For the redesigned screens I also wrote down every state, keyboard shortcut and the tab order,
		and worked directly with developers to build them as a polished set of web components.
	</p>
{/snippet}
