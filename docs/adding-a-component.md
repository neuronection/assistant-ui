# Adding a component

Checklist for landing a new component in the library.

## Before you build

- **Two-app rule**: is it needed by ≥2 family apps? If it exists in only one
  app, it belongs on the "decide-and-record" list until a second app needs it.
- **Boundary**: presentational + controlled only. No fetching, no
  stores, no router, no i18n engine, no API keys. Data in, events out.
- **React 18 + Tailwind 3/4 compatibility**: no React-19-only APIs (banned by
  lint), no assumptions about the app's Tailwind.

## Implementation rules

1. `forwardRef` on every DOM-emitting component.
2. `className` merges via `cn(internal, className)` — never replaces.
3. `asChild` (Radix Slot) where composition matters.
4. Controlled-first: `value` + `onValueChange`; `defaultValue` if cheap.
5. Semantic `--as-*` tokens only — no raw colors in component code.
6. `data-as="<component>"` attribute on the root element.
7. Label/button strings via props with English defaults (apps translate at
   call sites; career, study and health use i18next).
8. Icons via props (`icon?: LucideIcon`) with conservative defaults.
9. **No `-translate-x/y-*` utilities for overlay positioning.** On Tailwind 3
   apps those class names also resolve through the app stylesheet
   (transform-based) and double-apply with the library's translate-property
   version — center with `inset-0` + `m-auto` instead (guarded by a CI test).
10. **Overlay z-index goes through tokens** (`z-[var(--as-z-modal)]` /
    `z-[var(--as-z-popover)]`) — never a literal, so apps can restack.
11. App-glue files that shadow a library export name must import from
    `'@neuronection/assistant-ui'` **directly** (not via the app barrel) or
    the drift audit flags them.

## File layout

```
src/components/<name>/
├── <Name>.tsx
└── index.ts        (public re-exports)
```

Then wire it up:

- `src/index.ts` — add exports
- `package.json` `exports` + `tsup.config.ts` entry (per-module entry point)
- `scripts/audit-usage.mjs` — add the names drift-audit should catch

## Required companions (same PR)

- **Tests** (`tests/<name>.test.tsx`): render + interaction + **keyboard-nav
  assertions** + jest-axe. Keyboard tests are not deferred to later.
- **Matrix row** in [docs/accessibility.md](./accessibility.md): the
  documented contract may not promise anything the tests don't assert —
  write the test first, the doc row second.
- **Ladle story** (`playground/<name>.stories.tsx`): the gallery is the
  review surface for design — and CI screenshots it. Visual baselines are
  **CI-shot**: local `--update-snapshots` output may differ from CI
  rendering (font/antialiasing). Baselines come from the `visual` job —
  zero local baselines are committed, ever (the `tests/visual/__screenshots__`
  dir is CI-authoritative). For a new/changed story in a feature PR, expect
  the PR `visual` job to fail on the missing/diff snapshot: download that
  run's `visual-diffs` artifact, copy
  `test-results/.../<story-id>-actual.png` to
  `tests/visual/__screenshots__/gallery.spec.ts/<story-id>.png`, commit those
  PNGs in the PR, and push so `visual` re-runs green. For drift or merged
  intentional visual changes on `main`, trigger **Actions → CI → Run workflow**
  (branch `main`): the run re-executes `visual` and, **only when it fails**,
  the sequenced `visual-rebaseline` job checks out `main`, regenerates the
  baselines on the CI runner, opens a `chore(visual): rebaseline gallery` PR
  that contains **only** `tests/visual/__screenshots__`, and pushes it as the
  release GitHub App so its own checks report and count. Merge it once the
  required checks pass. The job refuses to run off `main` — a feature-branch
  dispatch would produce a "baselines PR" carrying feature work. If the
  dispatched run's `visual` job passed instead, the baselines were still
  canonical — nothing to do. Never fix CI visual failures by hand-committing
  locally-shot baselines.
- **Docs page** (`docs/components/<name>.md`): purpose, import line, props
  table (derive it from the component's Props interface — never invent),
  controlled contract, label/i18n contract, minimal + realistic snippets,
  accessibility link, related modules. See an existing page (e.g.
  [`docs/components/button.md`](./components/button.md)) as the template.
  The docs coverage check (`scripts/check-docs.mjs`, part of `pnpm verify`)
  fails when the page, the README row, the story or the accessibility row
  is missing.
- **Changeset** (`pnpm changeset`): minor for the new component.

## Verify

```bash
pnpm verify          # lint + typecheck + test + build
pnpm test:visual     # pixel-diffs every story against committed baselines
```

Check the component in a real app via the [local dev loop](./local-development.md)
before merging, especially if it replaces an existing app component
(same-commit delete rule).

## After a component replaces app-local copies

When apps adopt it: the app PR **deletes the local copy and imports the
library in the same commit**. No wrappers, no TODOs. The weekly drift-audit
workflow in each app (snippet: `.github/drift-audit.snippet.yml`) catches
regressions.

## Changing an existing component

The docs page **is the spec** — `check-docs.mjs` only verifies the page
exists, not that it matches the code:

- Any props/behavior change updates the page's props table, controlled
  contract, and snippets **in the same PR**. Derive the table from the
  component's Props interface — never hand-patch stale rows.
- If the component's purpose or scope shifts (what it is for, when to use
  it, what the presentational boundary keeps out), update the page's purpose and
  related-modules sections too.
- Visual changes: baselines are CI-shot only. Let the PR `visual` job fail
  on missing snapshots, download its `visual-diffs` artifact, copy
  `test-results/.../*-actual.png` to
  `tests/visual/__screenshots__/gallery.spec.ts/<story-id>.png`, commit those
  PNGs in the PR and re-run the visual job. Do not run
  `--update-snapshots` locally (local rendering can differ from CI).
- Changeset bump: patch for fixes, minor for new props/features; breaking
  changes follow semver (consumers pin `^0.x`).
- Keep snippets honest: prefer copying from a story or test so they
  compile against the current API.
