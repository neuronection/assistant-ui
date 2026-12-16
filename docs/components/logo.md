# Logo

Family brand marks and wordmarks rendered as inline `<svg>` wrappers with
approved matte 3D PNG renders embedded as base64 data URIs — no exposed SVG
vector path artwork: `NeuronectionMark`, `NeuronectionWordmark` (+ `mono`),
and per-app marks `CareerMark`, `StudyMark`, `HealthMark`, `DesktopMark`.
`useLogoId` is exported for building unique SVG ids in app-drawn marks (and
namespaces the `mono` wordmark alpha mask).

The embedded artwork comes from the approved Neuronection brand kit:
`CareerMark` ← `career-assistant/logos/career-512.png`, `StudyMark` ←
`study-assistant/logos/study-512.png`, `HealthMark` ←
`health-assistant/logos/health-512.png`, `DesktopMark` ←
`desktop-assistant/logos/square-512.png`, `NeuronectionMark` ←
`neuronection/logos/neuronection.png` (light) /
`neuronection/logos/neuronection-dark.png` (dark), and
`NeuronectionWordmark` ← `neuronection/logos/neuronection-wordmark.png`
(light) / `neuronection/logos/neuronection-wordmark-dark.png` (dark).
Product marks use one approved matte render for both theme surfaces. The
embedded renders are optimized RGBA PNGs: product marks 128×128
(`viewBox="0 0 128 128"`), `NeuronectionMark` 128×118
(`viewBox="0 0 128 118"`), and `NeuronectionWordmark` 616×73
(`viewBox="0 0 616 73"`).

## import

```ts
import {
  NeuronectionMark,
  NeuronectionWordmark,
  CareerMark,
  StudyMark,
  HealthMark,
  DesktopMark,
  useLogoId,
  type LogoProps,
} from '@neuronection/assistant-ui/logo'
```

## props

All marks accept `LogoProps` (extends SVG props minus `children`):

| prop | type | default | notes |
|---|---|---|---|
| `size` | `number \| string` | `32` (marks) / `20` (wordmark) | width & height unless overridden |
| `theme` | `'light' \| 'dark'` | `'light'` | sets `data-as-theme`; product marks share one approved matte render, `NeuronectionMark` picks the light/dark kit PNG, and `NeuronectionWordmark` uses the approved light/dark PNG renders |
| `title` | `string` | — | accessible `<title>` inside the SVG |
| `width` / `height` | `number \| string` | `size` | override the box (the SVG wrapper keeps its viewBox) |
| `className` / …svg props | — | — | merged/passed through |

`NeuronectionWordmark` adds `mono?: boolean` (default `false`) for the
single-color `currentColor` variant, rendered by masking a `currentColor`
rect through the approved PNG's alpha channel.

## controlled contract

None — static embedded PNG data URIs inside SVG wrappers. The `mono` wordmark
namespaces its alpha-mask id per instance with `useLogoId` so several marks
can share a page; the marks expose no gradient defs or vector path ids.

## labels & i18n

`title` is the accessible name — pass your app name or omit when the logo
sits next to visible text.

## examples

minimal:

```tsx
<HealthMark size={40} title="Health Assistant" />
```

realistic (dark theme wordmark in a footer):

```tsx
<NeuronectionWordmark size={20} mono theme="dark" title="Neuronection" />
```

## accessibility

See [accessibility.md](../accessibility.md#utilities-no-aria-contract):
presentational unless `title` is provided (then the SVG exposes its
`<title>`).

## related

[`AboutPanel`](./about.md) (uses the marks by default),
[`ThemeScope`](./theme-scope.md).
