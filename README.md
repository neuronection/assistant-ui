<!-- NEURONECTION:HEADER:START -->
<div align="center">

# Assistant UI

Shared interface components for Neuronection applications.

[![License](https://img.shields.io/badge/license-Apache--2.0-green.svg)](LICENSE)

**[Documentation](#documentation)**

Part of the <a href="https://neuronection.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://neuronection.com/logos/neuronection-dark.png?v=4"><img src="https://neuronection.com/logos/neuronection.png?v=4" height="22" align="middle" alt=""></picture>&nbsp;<picture><source media="(prefers-color-scheme: dark)" srcset="https://neuronection.com/logos/neuronection-wordmark-dark.png?v=4"><img src="https://neuronection.com/logos/neuronection-wordmark.png?v=4" height="14" align="middle" alt="Neuronection"></picture></a> family

</div>
<!-- NEURONECTION:HEADER:END -->

Shared React component library for the Neuronection assistant apps. One package, four apps: family look by default and app-specific styling through CSS-variable tokens. It works with React 18 and 19 and ships precompiled CSS.

Package: [`@neuronection/assistant-ui`](https://www.npmjs.com/package/@neuronection/assistant-ui) · Gallery: [neuronection.github.io/assistant-ui](https://neuronection.github.io/assistant-ui/)

## Features

- 80+ accessible components and patterns for settings, AI surfaces, chat, files, pickers, calendars and data tables.
- Controlled-first APIs with `className` merging, forwarded refs and typed English label defaults for translation at call sites.
- Keyboard and ARIA behavior tested alongside visual baselines; theming through `--as-*` variables and dark-mode token overrides.

## Install

Requires Node.js 26+ and React 18 or 19 (`react-dom` is a peer dependency).

```bash
pnpm add @neuronection/assistant-ui
```

## Quick start

Import the precompiled stylesheet once, then use a component:

```tsx
import '@neuronection/assistant-ui/styles.css'
import { Button } from '@neuronection/assistant-ui'

export function SaveButton() {
  return <Button>Save</Button>
}
```

The button renders with the family theme; override `--as-*` tokens in your app's theme CSS to match a product identity.

## Theming

All visuals flow through `--as-*` CSS variables. The defaults are the family look; each app overrides identity tokens in a small `theme.css` loaded after the library stylesheet. Dark mode remaps the same tokens under `.dark`. See [Theming](docs/theming.md) and [Import and theming](docs/guides/import-and-theming.md).

## Components

Every module has a subpath entry point (`@neuronection/assistant-ui/<module>`) and is re-exported from the package root. Start from the [component reference](docs/components/) or browse the [story gallery](https://neuronection.github.io/assistant-ui/). For AI settings, chat, file and utilities patterns, see the [guides](docs/guides/ai-settings.md) and [utilities](docs/guides/utilities.md).

## Development

```bash
pnpm install
pnpm dev           # Ladle playground on :61000
pnpm test --watch
pnpm verify        # lint + typecheck + test + build
pnpm test:visual   # Playwright screenshots vs committed baselines
```

Releases use [Changesets](CONTRIBUTING.md); CI publishes, never a laptop. See [Local development](docs/local-development.md), [Adding a component](docs/adding-a-component.md) and [Publishing](docs/publishing.md).

<!-- NEURONECTION:DOCUMENTATION:START -->
## Documentation

| Task | Guides |
| --- | --- |
| Start | [Adoption](docs/adoption.md) · [Theming](docs/theming.md) · [Component reference](docs/components/) |
| Build | [Local development](docs/local-development.md) · [Adding a component](docs/adding-a-component.md) · [Accessibility](docs/accessibility.md) · [Publishing](docs/publishing.md) |
<!-- NEURONECTION:DOCUMENTATION:END -->

<!-- NEURONECTION:SECURITY:START -->
## Security

Report vulnerabilities privately using the [security policy](SECURITY.md).
<!-- NEURONECTION:SECURITY:END -->

<!-- NEURONECTION:LICENSE:START -->
## License

[Apache License 2.0](LICENSE)
<!-- NEURONECTION:LICENSE:END -->
