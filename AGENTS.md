You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

## Available Svelte MCP Tools:

### 1. list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

### 2. get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

### 3. svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.

### 4. playground-link

Generates a Svelte Playground link with the provided code.
After completing the code, ask the user if they want a playground link. Only call this tool after user confirmation and NEVER if code was written to files in their project.

## Project Toolchain

This project uses [Vite+](https://viteplus.dev) (`vp`) on top of pnpm, with SvelteKit. Vite+ provides
Vite (aliased to `@voidzero-dev/vite-plus-core` via the pnpm catalog), Oxfmt, `vp staged`
pre-commit hooks, and Node/pnpm version pinning (`.node-version`, `packageManager`). Formatter
settings live in the `fmt` block of `vite.config.ts`, not in `.oxfmtrc.json`.

Oxlint is intentionally disabled (`check.lint: false`) because it does not support `.svelte` files
well yet. Type checking is done by `svelte-check` through the `check` script.

### Review Checklist

- [ ] Run `vp install` after pulling dependency changes.
- [ ] Run `vp check` (format) and `vp run check` (svelte-check) after code or configuration changes.
- [ ] Run `vp build` for production validation.
- [ ] If setup or runtime behavior looks wrong, check `vp toolchain` and `vp env current` before changing configuration.
