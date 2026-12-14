/** Warn when CSS uses features that aren't Baseline yet (see "Browser Support" in AGENTS.md).
 * "newly": Baseline Newly available features pass; Limited-availability features warn, as a
 * reminder that they must be progressive enhancement. */
/** @type {import('stylelint').Config} */
export default {
	plugins: ['stylelint-plugin-use-baseline'],
	overrides: [{ files: ['**/*.svelte'], customSyntax: 'postcss-html' }],
	rules: {
		'plugin/use-baseline': [true, { available: 'newly', severity: 'warning' }]
	}
};
