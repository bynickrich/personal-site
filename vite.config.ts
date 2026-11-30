import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import tailwindcss from '@tailwindcss/vite';
import { mdsvex } from 'mdsvex';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
	staged: {
		'*': 'vp check --fix'
	},
	// Oxlint doesn't handle .svelte files well yet, so `vp check` only formats.
	// Type checking stays with svelte-check (`vp run check`).
	check: {
		lint: false
	},
	fmt: {
		printWidth: 100,
		useTabs: true,
		singleQuote: true,
		semi: true,
		trailingComma: 'none',
		svelte: true,
		sortImports: true,
		sortTailwindcss: {
			stylesheet: './src/routes/layout.css'
		},
		sortPackageJson: true,
		ignorePatterns: [
			'static/**',
			'.claude/skills/**',
			'.claude/agents/**',
			'.github/skills/**',
			'.github/agents/**',
			'package-lock.json',
			'pnpm-lock.yaml',
			'yarn.lock',
			'bun.lock',
			'bun.lockb',
			'nub.lock'
		]
	},
	devtools: { apply: 'serve' },
	plugins: lazyPlugins(() => [
		tailwindcss(),
		mdsvex({ extensions: ['.svx'] }),
		svelteDevtools(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			extensions: ['.svelte', '.svx']
		})
	])
});
