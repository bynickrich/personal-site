# Nick Richardson — Personal Site

My personal site and portfolio. It is where I document selected product-design and design-engineering work, and where I experiment with the site itself.

Built with SvelteKit, Svelte 5, and TypeScript. The toolchain is
[Vite+](https://viteplus.dev) (`vp`), which runs on top of pnpm and bundles Vite and Oxfmt.

## Local development

Install [Vite+](https://viteplus.dev/guide/), then install dependencies and start the development server:

```sh
vp install
vp dev
```

The local URL will be printed in the terminal. Pass `--open` if you want Vite to open it automatically:

```sh
vp dev --open
```

## Checks

```sh
vp check      # formatting (Oxfmt)
vp run check  # svelte-check
vp build
```

A pre-commit hook runs `vp staged`, which formats staged files.
