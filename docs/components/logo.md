# Logo

Family brand marks and wordmarks as inline SVGs: `NeuronectionMark`,
`NeuronectionWordmark` (+ `mono`), and per-app marks `CareerMark`,
`StudyMark`, `HealthMark`, `DesktopMark`. `useLogoId` is exported for
building unique SVG ids in app-drawn marks.

The embedded artwork comes from the approved Neuronection brand kit:
`CareerMark` ← `career-assistant/web/favicon.svg`, `StudyMark` ←
`study-assistant/web/favicon.svg`, `HealthMark` ←
`health-assistant/web/favicon.svg`, `DesktopMark` ←
`desktop-assistant/web/favicon.svg`, `NeuronectionMark` ←
`neuronection/logos/neuronection.svg` (light) /
`neuronection-dark.svg` (dark), and `NeuronectionWordmark` ←
`neuronection/logos/neuronection-wordmark.svg`. Product marks use the single
approved small-size vector for both theme surfaces.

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
| `theme` | `'light' \| 'dark'` | `'light'` | sets `data-as-theme`; product marks share one approved artwork, `NeuronectionMark` picks the light/dark kit artwork, and `NeuronectionWordmark` uses `#055F9C` (light) / `#2BA0EE` (dark) |
| `title` | `string` | — | accessible `<title>` inside the SVG |
| `width` / `height` | `number \| string` | `size` | override the square box |
| `className` / …svg props | — | — | merged/passed through |

`NeuronectionWordmark` adds `mono?: boolean` (default `false`) for the
single-color `currentColor` variant.

## controlled contract

None — static SVGs. `HealthMark` namespaces its spectrum gradient id per
instance with `useLogoId` so several marks can share a page.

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
