# assistant-ui

Shared React component library for the **Assistant family** — four sibling
apps that AI-help people with career, study, health, and their desktop. One
package, four apps: family look by default, app flavor via CSS-variable
design tokens.
Works in React 18 & 19 and alongside Tailwind 3 or 4 — the library ships
**precompiled CSS**, so your app's Tailwind never compiles library classes.

**[neuronection.com](https://neuronection.com)** — the family hub.

[![npm](https://img.shields.io/npm/v/@neuronection/assistant-ui)](https://www.npmjs.com/package/@neuronection/assistant-ui)
[![License](https://img.shields.io/badge/license-Apache%202.0-green.svg)](LICENSE)

| App | What it is |
|---|---|
| [**career-assistant**](https://github.com/neuronection/career-assistant) | Job discovery, AI matching and university pathways for students |
| [**study-assistant**](https://github.com/neuronection/study-assistant) | Study workspace: notes, materials, chat with math & code rendering |
| [**health-assistant**](https://health-assistant.io) | Universal health data platform — self-hosted, privacy-first, [open source](https://github.com/health-assistant-io/health-assistant) |
| [**desktop-assistant**](https://github.com/neuronection/desktop-assistant) | System-tray AI launcher — global hotkey, streaming chat, voice input, local-only history |

Security reports: see [SECURITY.md](SECURITY.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md). Community expectations: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

The family shares its UI DNA here: **80+ modules, 690+ tests** (keyboard-nav
+ axe per component), built on Radix, token-themed so every app looks like a
sibling without sharing a stack. Patterns the apps actually use — provider &
model settings blocks, AI affordances (ask/fill/act), date & clock pickers,
async comboboxes, file attachment surfaces, chat surfaces & trace panes — live in the package, not
copy-pasted in four repos.

## Install

```bash
pnpm add @neuronection/assistant-ui
```

Then do exactly two things in your app entry:

```tsx
import '@neuronection/assistant-ui/styles.css'
import './theme.css' // your app's token overrides, loaded after
```

```tsx
import { Button, ConfirmationModal, Input } from '@neuronection/assistant-ui'
```

## Theming

All visuals flow through `--as-*` CSS variables. The defaults are the family
look (extracted from study-assistant); each app overrides identity tokens in
a small `theme.css`:

```css
:root {
  --as-primary: oklch(0.62 0.15 152);
  --as-radius: 0.75rem;
}
```

Dark mode is the same story: remap the tokens under `.dark` (health-assistant
ships a class-based dark theme this way) — no component rewrites. Overlay
stacking is token-driven too (`--as-z-modal`, `--as-z-popover`) so library
dialogs clear your app chrome. Full guide: [docs/theming.md](./docs/theming.md).

## Components

Every module has its own entry point (`import { Menu } from
'@neuronection/assistant-ui/menu'`) and everything is re-exported from the
package root. Each module links a reference page under
[docs/components/](./docs/components/) below; the `.d.ts` files in the
package's `dist/` stay the authoritative API for your installed version.
Visual reference: [gallery](https://neuronection.github.io/assistant-ui/).

| Module | Exports | Gallery |
|---|---|---|
| [`button`](./docs/components/button.md) / [`badge`](./docs/components/badge.md) / [`card`](./docs/components/card.md) | `Button`, `buttonVariants` · `Badge`, `badgeVariants` · `Card`, `CardHeader/Title/Description/Content/Footer` | [stories](https://neuronection.github.io/assistant-ui/?story=button--variants) |
| [`modal`](./docs/components/modal.md) (`Modal` + parts incl. `ModalBody`, `PanelModal`) | `Modal` + parts (compound Radix dialog) · `PanelModal` (header/body/footer shell, full-screen on mobile) | [stories](https://neuronection.github.io/assistant-ui/?story=modal--sizes) |
| [`confirmation-modal`](./docs/components/confirmation-modal.md) / [`form-modal`](./docs/components/form-modal.md) | `ConfirmationModal` · `FormModal` (form-in-modal shell: `headerActions`, reject button, busy states) | [stories](https://neuronection.github.io/assistant-ui/?story=modal--confirmation) |
| [`popover`](./docs/components/popover.md) / [`popover-button`](./docs/components/popover-button.md) | compound Radix `Popover` + parts · `PopoverButton` (self-contained trigger + panel, hover-open, lazy children, `closeSignal`) | [stories](https://neuronection.github.io/assistant-ui/?story=popover-button--default) |
| [`menu`](./docs/components/menu.md) / [`context-menu`](./docs/components/context-menu.md) | `Menu`, `MenuTrigger/Content/Item/Separator/Label`, `ActionMenu` (items-driven) · `ContextMenu` (coordinate-anchored, `{x, y, items, onClose}`, `ContextMenuEntry` items incl. `{ key, separator: true }` group dividers) | [stories](https://neuronection.github.io/assistant-ui/?story=menu--compound-menu) |
| [`combobox`](./docs/components/combobox.md) | `Combobox`, `ComboboxMulti` — the family select primitive (labelled-field recipe, no separate SelectField), async mode (`onSearchChange` + `loading`), grouping, capability badges, option previews + visual grid layout, `hideSearch`, full keyboard nav | [stories](https://neuronection.github.io/assistant-ui/?story=combobox--single-select) |
| [`command-list`](./docs/components/command-list.md) / [`command-palette`](./docs/components/command-palette.md) | `CommandList` (inline controlled command listbox: groups, per-group fuzzy/`none` filtering, keywords, disabled semantics, IME guard, result-count live region) · `CommandPalette` (modal wrapper on `Modal`; app owns catalog, ordering and actions) | [list](https://neuronection.github.io/assistant-ui/?story=command-list--default) · [palette](https://neuronection.github.io/assistant-ui/?story=command-palette--default) |
| [`shortcut-list`](./docs/components/shortcut-list.md) | `ShortcutList` — presentational grouped keycap list (no shell, query or actions) | [stories](https://neuronection.github.io/assistant-ui/?story=shortcut-list--default) |
| [`multi-select-picker`](./docs/components/multi-select-picker.md) | `MultiSelectPicker`, `PickerBrowseModal`, `PickerBulkSelect` — type-ahead + browse-modal picker (client `options` or server `onSearch`), single/multi, selection chips, opt-in bulk select-all, full combobox keyboard nav | [stories](https://neuronection.github.io/assistant-ui/?story=multi-select-picker--multi-select) |
| [`tooltip`](./docs/components/tooltip.md) | `Tooltip` + parts, `InfoTooltip` | [stories](https://neuronection.github.io/assistant-ui/?story=overlay--tooltips) |
| [`wizard`](./docs/components/wizard.md) | `Wizard` (steps config + `renderStep`, per-step validation gates, modal/drawer variants), `Stepper` (dots/labels) | [stories](https://neuronection.github.io/assistant-ui/?story=wizard--modal-wizard) |
| [`input`](./docs/components/input.md) / [`textarea`](./docs/components/textarea.md) / [`search-input`](./docs/components/search-input.md) / [`expandable-search`](./docs/components/expandable-search.md) | `Input` (label/hint/error wiring) · `Textarea` · `SearchInput` · `ExpandableSearch` | [stories](https://neuronection.github.io/assistant-ui/?story=misc--inputs) |
| [`rich-text-editor`](./docs/components/rich-text-editor.md) | `RichTextEditor` — controlled tiptap markdown editor: full-override `extensions`, configurable toolbar groups + per-level headings + `toolbarExtra` slot, `onReady`/`contentClassName` composition props, label/icon props, caret-preserving external sync | [stories](https://neuronection.github.io/assistant-ui/?story=rich-text-editor--default) |
| [`dictation`](./docs/components/dictation.md) / [`ai-text-transform`](./docs/components/ai-text-transform.md) | `useDictation` + `DictationButton`/`DictationStrip` (transport-injected STT) · `DictationUnavailable` (app-resolved capability gate) · `useAiTextTransform` (streaming transform state machine) | [stories](https://neuronection.github.io/assistant-ui/?story=dictation--dictation) · [unavailable](https://neuronection.github.io/assistant-ui/?story=dictation--unavailable) |
| [`text-diff-view`](./docs/components/text-diff-view.md) | `TextDiffView` — side-by-side diff with word-level highlights, line numbers, change navigation, folds, virtualization (+ exported `computeLineDiff`/`wordSegments`) | [stories](https://neuronection.github.io/assistant-ui/?story=text-diff-view--default) |
| [`markdown-diff-view`](./docs/components/markdown-diff-view.md) | `MarkdownDiffView` — side-by-side **formatted** markdown diff (KaTeX/tables/diagrams render; block-level compare, change navigation, folds, + `splitMarkdownBlocks`) | [stories](https://neuronection.github.io/assistant-ui/?story=markdown-diff-view--default) |
| [`chip-input`](./docs/components/chip-input.md) / [`chip-list`](./docs/components/chip-list.md) | `ChipInput` (Enter/comma commit, paste-splits, Backspace-removes) · `ChipList` (variant pills, clickable, removable) | [stories](https://neuronection.github.io/assistant-ui/?story=phase2--chip-editing) |
| [`time-picker`](./docs/components/time-picker.md) / [`time-list`](./docs/components/time-list.md) | `TimePicker` (clock face, 24h value, 12h UI, editable fields) · `TimeList` (time chips with per-chip pickers) | [stories](https://neuronection.github.io/assistant-ui/?story=time-pickers--time-picker-story) |
| [`date-picker`](./docs/components/date-picker.md) | `DatePicker` (popover calendar: days/months/years views, min/max, `allowClear`, arrow-key day grid, `unstyled` variant) | [stories](https://neuronection.github.io/assistant-ui/?story=phase2--date-pickers) |
| [`range-bar`](./docs/components/range-bar.md) / [`scale-slider`](./docs/components/scale-slider.md) | `RangeBar` (low–high band + value dot) · `ScaleSlider` (+ `scaleColorForValue`) | [stories](https://neuronection.github.io/assistant-ui/?story=phase2--range-bars) |
| [`table`](./docs/components/table.md) | `Table` (headers/rows, opt-in empty state) | [stories](https://neuronection.github.io/assistant-ui/?story=phase2--data-table) |
| [`check-indicator`](./docs/components/check-indicator.md) / [`selection-bar`](./docs/components/selection-bar.md) / [`view-toggle`](./docs/components/view-toggle.md) | `CheckIndicator` (tri-state) · `SelectionBar` (bulk-select bar) · `ViewToggle` (grid/list) | [stories](https://neuronection.github.io/assistant-ui/?story=controls--selection) |
| [`filters`](./docs/components/filters.md) | `FilterBar` / `FacetChip` / `FilterSection` / `FilterRail` — faceted filtering as a view model: pill triggers, toggle/single/multi facets, popover options with counts, search above a threshold, active-value pills, folded "More" facets, clear-all and a host-formatted summary; a vertical `<aside>` rail or a compact toolbar + filter sheet built from `FilterSection`s hosting `FacetChip variant="inline"` | [stories](https://neuronection.github.io/assistant-ui/?story=filters--filters-rail-layout) |
| [`segmented-tabs`](./docs/components/segmented-tabs.md) | `SegmentedTabs` (pill tablist with sliding thumb, arrow-key activation, disabled-skip, optional multi-row `wrap`) | [stories](https://neuronection.github.io/assistant-ui/?story=segmented-tabs--three-tabs) |
| [`error-banner`](./docs/components/error-banner.md) / [`undo-notice`](./docs/components/undo-notice.md) / [`empty-state`](./docs/components/empty-state.md) / [`spinner`](./docs/components/spinner.md) / [`skeleton`](./docs/components/skeleton.md) | presentational feedback: alert banner with `action` slot · undo toast · `EmptyState` · `Spinner` · `Skeleton`/`SkeletonText` shimmer placeholders (reduced-motion static) · rich hover previews: [`hover-card`](./docs/components/hover-card.md) | [stories](https://neuronection.github.io/assistant-ui/?story=hover-card--basic)(https://neuronection.github.io/assistant-ui/?story=feedback--errors) |
| [`info-button`](./docs/components/info-button.md) / [`field-label`](./docs/components/field-label.md) / [`copy-button`](./docs/components/copy-button.md) / [`breadcrumbs`](./docs/components/breadcrumbs.md) | `InfoButton` · `FieldLabel` · `CopyButton` (clipboard + copied state) · `Breadcrumbs` (SPA links via `linkComponent`) | [stories](https://neuronection.github.io/assistant-ui/?story=phase2--copy-buttons) |
| [`ai-button`](./docs/components/ai-button.md) / [`ai-actions-dropdown`](./docs/components/ai-actions-dropdown.md) / [`ai-magic-fill`](./docs/components/ai-magic-fill.md) | AI affordances: ask-with-suggestions (controlled open, icon-only mode) · action menu + custom prompt · describe-in-words fill modal — API calls stay app-side | [stories](https://neuronection.github.io/assistant-ui/?story=ai-patterns--ai-buttons) |
| [`chat-core`](./docs/components/chat-core.md) | `useChatStream` (transport-injected live-turn state machine), `liveTurnReducer`, `ChatMessageView`, family `ChatStreamEvent` vocabulary, branch-tree utils (`buildBranchTree`, `walkActivePath`, `variantInfo`) | [stories](https://neuronection.github.io/assistant-ui/?story=chat-core--chat-core-story) |
| [`chat-markdown`](./docs/components/chat-markdown.md) | `MarkdownSurface` (read-only streaming markdown: GFM + KaTeX + lazy mermaid + copyable code blocks; no raw HTML) · `MarkdownCodeBlock` · `MermaidDiagram` | [stories](https://neuronection.github.io/assistant-ui/?story=chat-markdown--default) |
| [`chat-message`](./docs/components/chat-message.md) / [`chat-reasoning`](./docs/components/chat-reasoning.md) / [`chat-tool-card`](./docs/components/chat-tool-card.md) / [`chat-turn-status`](./docs/components/chat-turn-status.md) | `ChatMessage` (bubble: actions row, variant switcher, edit-and-resend, error/interrupted states) · `ChatReasoning` (collapsible thinking block: animated reveal, streaming accent, auto-collapse) · `ChatToolCard` (tool observation: status, duration, args/result, app-provided result views via `renderResult`) · `ChatTurnStatus` (live pre-text turn status: dots, phase label, elapsed timer) | [stories](https://neuronection.github.io/assistant-ui/?story=chat-message--assistant) |
| [`chat-pending`](./docs/components/chat-pending.md) | `ChatPending` — first-token latency placeholder: narrated phase row (`ChatTurnStatus`) over an AI-accented shimmer bubble for the transcript's `live` tail | [stories](https://neuronection.github.io/assistant-ui/?story=chat-pending--default) |
| [`chat-welcome`](./docs/components/chat-welcome.md) | `ChatWelcome` — chat empty-state kit: breathing `--as-ai` orb, greeting + subtitle, staggered suggestion slots (`page` / `sidebar` / `bubble` densities) | [stories](https://neuronection.github.io/assistant-ui/?story=chat-welcome--default) |
| [`chat-suggestion-card`](./docs/components/chat-suggestion-card.md) | `ChatSuggestionCard` — the standard suggestion chip for welcome screens and composer strips: icon + title + hint, hover lift | [stories](https://neuronection.github.io/assistant-ui/?story=chat-welcome--default) |
| [`chat-hitl`](./docs/components/chat-hitl.md) | `HitlProposalCard` / `FieldDiff` — human-in-the-loop proposal cards: field-level before/after diffs (long text via TextDiffView, structured collection chips), approve/reject with armed destructive confirm, preview slot, pending/approved/rejected/conflict/expired/reverted states | [stories](https://neuronection.github.io/assistant-ui/) |
| [`concept-graph`](./docs/components/concept-graph.md) | `ConceptGraphView` — generic node-graph canvas (React Flow + d3-force + dagre): force/hierarchy layouts, search-to-dim, legend, MiniMap, PNG export, consumer detail-card/context-menu render props; data colors via `kindColors`/`relationColors`, all strings via `labels` | [stories](https://neuronection.github.io/assistant-ui/?story=concept-graph--force) |
| [`chat-composer`](./docs/components/chat-composer.md) | `ChatComposer` — auto-growing IME-safe input with send/stop states, toolbar/attachment/suggestion slots, drag-drop + paste wiring, `data-multiline` row styling hook | [stories](https://neuronection.github.io/assistant-ui/?story=chat-composer--default) |
| [`chat-transcript`](./docs/components/chat-transcript.md) / [`chat-branch-tree`](./docs/components/chat-branch-tree.md) / [`chat-session-list`](./docs/components/chat-session-list.md) | `ChatTranscript` (log semantics, polite announcements, stick-to-bottom + jump pill, optional virtualization) · `ChatBranchTree` (OpenWebUI-style branch rail, keyboard tree nav) · `ChatSessionList` (fuzzy search, date groups, row actions) | [stories](https://neuronection.github.io/assistant-ui/?story=chat-surfaces--transcript) |
| [`account-session-list`](./docs/components/account-session-list.md) / [`secret-once-block`](./docs/components/secret-once-block.md) | `AccountSessionList` (active sessions: current badge, device icon + badge slots, per-row revoke with controlled busy row, revoked/non-revocable rows, preformatted details) · `SecretOnceBlock` (shown-once secret body: monospace wrap, host warning, copy feedback) — no fetch, no date parsing, no secret storage | [stories](https://neuronection.github.io/assistant-ui/?story=account-session-list--populated) |
| [`chat-panel`](./docs/components/chat-panel.md) / [`chat-drawer`](./docs/components/chat-drawer.md) / [`chat-launcher`](./docs/components/chat-launcher.md) | the three chat surfaces from one assembly — `ChatPanel` host (`page` \| `sidebar` \| `bubble`) · `ChatDrawer` (resizable sidepanel on Radix Dialog, keyboard resize) · `ChatLauncher` (floating bubble → anchored panel, badge) | [stories](https://neuronection.github.io/assistant-ui/?story=chat-surfaces--transcript) |
| [`chat-tools-catalog`](./docs/components/chat-tools-catalog.md) | `ChatToolsCatalog` — searchable disclosure catalog of the tools an assistant can use (name, title, scope, arguments, example, response); fetching stays app-side | [stories](https://neuronection.github.io/assistant-ui/?story=chat-tools-catalog--default) |
| [`chat-export`](./docs/components/chat-export.md) | `buildChatMarkdown` / `chatExportFileName` / `downloadChatMarkdown` — conversation → Markdown export with role-label styles and app-supplied blockquote annotations | [stories](https://neuronection.github.io/assistant-ui/?story=chat-export--bold-style) |
| [`chat-history-button`](./docs/components/chat-history-button.md) | `ChatHistoryButton` — labelled history popover for a chat header (open-refresh hook, close-on-pick); the session list stays app-side | [stories](https://neuronection.github.io/assistant-ui/?story=chat-history-button--default) |
| [`chat-trace-meta`](./docs/components/chat-trace-meta.md) | `ChatTraceMeta` — compact `model · duration · N tools` trace badges; renders nothing without data | [stories](https://neuronection.github.io/assistant-ui/?story=chat-trace-meta--default) |
| [`chat-trace-timeline`](./docs/components/chat-trace-timeline.md) |
| [`detail-value`](./docs/components/detail-value.md) | `DetailValue` — internal parsed-detail pane (key/value rows, value chips, preformatted fallback) used by chat-tool-card + chat-trace-timeline | [stories](https://neuronection.github.io/assistant-ui/) |
 `ChatTraceTimeline` — collapsible per-turn trace: duration-proportional phase/tool bars, tokens, model, reasoning disclosure | [stories](https://neuronection.github.io/assistant-ui/?story=chat-trace-timeline--default) |
| [`flow-status`](./docs/components/flow-status.md) | `FlowStatusCard` (multi-step AI-flow progress from the family event vocabulary: per-node status, current-step emphasis, progress summary, error + retryable, controlled retry/cancel/resume, `detail` slot for HITL cards) | [stories](https://neuronection.github.io/assistant-ui/?story=flow-status--running) |
| [`flow-trace`](./docs/components/flow-trace.md) | `FlowTraceCard` (run ledger over the library-owned `FlowTrace` schema: outcome badge, stage timeline, per-call LLM table with tokens/latency/prompt version, ops ✓/✗ list, simulated badge for mock rows) + `FlowTelemetryStrip` (compact `calls · tokens in/out · edits` live counters) | [stories](https://neuronection.github.io/assistant-ui/?story=flow-trace--completed-run) |
| [`settings-shell`](./docs/components/settings-shell.md) / [`provider-form`](./docs/components/provider-form.md) / [`connection-test-row`](./docs/components/connection-test-row.md) | `SettingsShell` (controlled two-pane nav with optional controlled `back` control for focused settings navigation) · `ProviderForm` (write-only API-key field) · `ConnectionTestRow` (idle/testing/ok/fail + latency, `inline` variant + meta slot) | [stories](https://neuronection.github.io/assistant-ui/?story=settings-trio--provider-form-story) |
| [`provider-setup-tiles`](./docs/components/provider-setup-tiles.md) / [`provider-setup-form`](./docs/components/provider-setup-form.md) / [`setup-review`](./docs/components/setup-review.md) / [`setup-assignments`](./docs/components/setup-assignments.md) / [`setup-steps`](./docs/components/setup-steps.md) / [`switch-row`](./docs/components/switch-row.md) / [`provider-logo`](./docs/components/provider-logo.md) / [`setup-first-run-card`](./docs/components/setup-first-run-card.md) | The one-click setup kit (BYOK + decision models): neutral equal-weight preset tiles (family order, no "recommended", optional per-tile capability chips — chat/vision/decision/local, i18n labels prop-injected) · guided setup form (checklist + copy buttons, write-only `new-password` key, Advanced disclosure with fixed-base read-only, §15 error enum copy prop-injected) · editable pre-flight review emitting the five-bind options body `{curatedIds, bindChat, bindVision, bindStt, bindDecision}` (decision-only presets show the decision slot only) · the review's "Default assignments" switch section (`aria-current` step headers for wizard progress) · labeled `role="switch"` row with `now:` sub-line · simple-icons provider mark with monogram fallback (openai/groq gone upstream), `currentColor` · first-run CTA card with local-probe status | [stories](https://neuronection.github.io/assistant-ui/?story=ai-settings-assembly--ai-settings-setup-tiles-story) |
| [`provider-card`](./docs/components/provider-card.md) | `ProviderCard` — provider summary card: mark + name + identity badges + muted subtitle line (endpoint context, `nameTitle`/tooltip-bearing), display-only `ConnectionTestRow` status line, management actions in a labelled `⋯` overflow menu | [stories](https://neuronection.github.io/assistant-ui/?story=ai-settings-assembly--default) |
| [`web-search-providers`](./docs/components/web-search-providers.md) | The web-search settings family in the AI-providers pattern: `WebSearchProvidersPanel` (composed), `WebSearchProvidersList` (ProviderCards + `⋯` menu), `WebSearchProviderWizard` (tiles → settings form), `WebSearchProviderSettingsForm`, `WebSearchProviderTiles`; catalog-driven, presentational, every label overridable | [stories](https://neuronection.github.io/assistant-ui/?story=web-search-providers--default) |
| [`translation-providers`](./docs/components/translation-providers.md) | The translation-provider settings family in the AI-providers pattern: `TranslationProvidersPanel` (composed), `TranslationProvidersList` (ProviderCards + `⋯` menu), `TranslationProviderWizard` (engine tiles → settings form), `TranslationProviderSettingsForm`, `TranslationEngineTiles`; catalog-driven, presentational, every label overridable | [stories](https://neuronection.github.io/assistant-ui/?story=translation-providers--default) |
| [`admin-user-table`](./docs/components/admin-user-table.md) | `AdminUserTable` — controlled admin user management table (email + "(you)" marker, activity count, role/status, promote/demote, activate/deactivate, inline password reset with min-length gate, force logout; guard-rail 403s as friendly messages) | [stories](https://neuronection.github.io/assistant-ui/?story=admin-user-table--default) |
| [`admin-resource-table`](./docs/components/admin-resource-table.md) | `AdminResourceTable` — generic controlled admin list: search/filter/sort/pagination, status/scope/default badges, row actions, bulk selection + hard cap, empty/loading/error, caption/`aria-sort`/result-count | [stories](https://neuronection.github.io/assistant-ui/?story=admin-resource-table--default) |
| [`admin-resource-editor`](./docs/components/admin-resource-editor.md) | `AdminResourceEditor` — controlled editor shell with `instant` / `save-bar` / `card` modes, dirty/saving/saved/error/validation slots; fields stay app-composed | [stories](https://neuronection.github.io/assistant-ui/?story=admin-resource-editor--card) |
| [`persona-switcher`](./docs/components/persona-switcher.md) | `PersonaSwitcher` — grouped, searchable persona picker with a named trigger (pending identity + non-duplicating accessible name), scope/default/pending/archived/unavailable markers, shared action rules, modal focus-trapped dialog, compact collapsible tag filters, inline bubble region, loading/empty/error; validates same-origin and desktop `persona-media://` asset URLs | [stories](https://neuronection.github.io/assistant-ui/?story=persona-switcher--picker) |
| [`persona-fields`](./docs/components/persona-fields.md) | `PersonaAvatarPicker` / `PersonaAccentPicker` / `PersonaIconPicker` / `PersonaResponseLanguageField` / `PersonaTagEditor` / `PersonaTagChip` — shared persona editor fields with guarded 128×128 avatar/tag upload or async `onUpload` with progress/fallback, drag/drop/paste, keyboard crop/zoom preview, same-origin asset-URL/data-URL and safe local `persona-media://asset/<sha256>(/thumb)?` protocol validation, contract mapping helpers, accent/icon pickers, response-language Combobox, tag list editing (labels, icons, 32×32 logos, validation), shared contract constants and safe URL helpers | [stories](https://neuronection.github.io/assistant-ui/?story=persona-fields--editors) |
| [`persona-list`](./docs/components/persona-list.md) | `PersonaCardGrid` / `PersonaCard` — controlled settings card grid (deep-link `hrefFor`, read-only view/open, lifecycle actions + busy action, shared action rules, search/tag filters, toolbar/footer slots, badge cap, loading/empty/no-results/error, lazy same-origin/`persona-media://` asset avatar/tag rendering with icon/initial fallback) | [stories](https://neuronection.github.io/assistant-ui/?story=persona-list--full-grid) |
| [`persona-locales`](./docs/components/persona-locales.md) | `PersonaLocalesEditor` — controlled localized versions with active-locale radio menu (endonym + ltr code + source/authored/machine/needs-review/not-localized badge precedence), source-language Combobox, 40/120/500 fields, add/remove locale and AI-generate slot state | [stories](https://neuronection.github.io/assistant-ui/?story=persona-locales--full) |
| [`persona-version-history`](./docs/components/persona-version-history.md) | `PersonaVersionHistory` / `PersonaPublishDialog` — controlled version list with compare/restore/busy + diff slot, and publish modal with change note, required/dirty guards and stale/error display | [stories](https://neuronection.github.io/assistant-ui/?story=persona-version-history--history) |
| [`persona-switch-strip`](./docs/components/persona-switch-strip.md) | `PersonaSwitchStrip` — shared pending/queued/undo/stop-and-switch/blocked/archived/error strip with bidi names, status/alert live roles, actions and dismiss | [stories](https://neuronection.github.io/assistant-ui/?story=persona-switch-strip--all-states) |
| [`template-prompt-field`](./docs/components/template-prompt-field.md) | `TemplatePromptField` — plain-text prompt editor with `{{variable}}` chips inserted at the caret, contract-aligned unknown/unclosed-syntax and 100-substitution validation, UTF-8 byte soft/hard budgets and a host preview slot | [stories](https://neuronection.github.io/assistant-ui/?story=template-prompt-field--default) |
| [`tool-access-matrix`](./docs/components/tool-access-matrix.md) | `ToolAccessMatrix` — grouped tool switches with risk/approval badges, named unavailable reasons, fixed always-on rows, an indeterminate per-group select-all and “Unavailable — remove” rows for stale selected keys | [stories](https://neuronection.github.io/assistant-ui/?story=tool-access-matrix--default) |
| [`settings-page-header`](./docs/components/settings-page-header.md) | `SettingsPageHeader` — settings/admin page header with an optional user-facing scope-label slot (Personal / Team / Instance), status badges and actions | [stories](https://neuronection.github.io/assistant-ui/?story=settings-page-header--default) |
| [`surface-renderer`](./docs/components/surface-renderer.md) | `SurfaceRenderer` — the declarative-surface renderer: the charter's closed component vocabulary (stat/table/cards/filter-bar/select/badge/progress/actions/evidence) rendered from a schema + resolved labels with typed action ids out — promoted from desktop's PackReportRenderer, career + desktop are hosts, pinned by the shared fixture wall | [stories](https://neuronection.github.io/assistant-ui/?story=surface-renderer--default) |
| [`integration-contracts`](./docs/components/integration-contracts.md) / [`integration-atoms`](./docs/components/integration-atoms.md) | The integrations kit foundation: generated charter vocabulary + view-model mapping target (origin classes, categories, status, tiers, capability ids, risk classes, verbatim consent disclosures — regenerated from the vendored `contracts/extension-charter.json`, byte-identity walled) · the shared atoms (`OriginChip` D25 display law, `StatusBadge`, `TierBadge`, risk-marked `IntegrationCapabilityChips`) | [stories](https://neuronection.github.io/assistant-ui/?story=integration-atoms--origin-chips) |
| [`integration-card`](./docs/components/integration-card.md) / [`integration-catalog-grid`](./docs/components/integration-catalog-grid.md) / [`integration-instances-list`](./docs/components/integration-instances-list.md) / [`integration-sources-list`](./docs/components/integration-sources-list.md) | The registry surfaces: `IntegrationCard` (identity, verbatim provenance, origin/tier/capability chips, update states, typed actions out, detail + actions slots) · `IntegrationCatalogGrid` (charter-category groups, controlled search, host-compat results verbatim, loading/error/empty) · `IntegrationInstancesList` (instances grouped under their extension, conditions + runtime fields, per-instance typed actions) · `IntegrationSourcesList` (sources with status, pinned-ref short forms, GitOps indicators, candidates → consent handoff) | [stories](https://neuronection.github.io/assistant-ui/?story=integration-sources-list--default) |
| [`add-integration-source-dialog`](./docs/components/add-integration-source-dialog.md) / [`consent-dialog`](./docs/components/consent-dialog.md) / [`integration-config-form`](./docs/components/integration-config-form.md) | The flow dialogs: `AddIntegrationSourceDialog` (one flow for git + local sources, sealed credential slot, fetch/validate progress) · `ConsentDialog` (install + capability-growth re-consent + update — the charter's payload rendered VERBATIM with the D22 law disclosure as data and the G7 change summary) · `IntegrationConfigForm` (JSON-schema-subset fields, `x-secret` password fields with hint-only sealed slots, async host validation in/results out) | [stories](https://neuronection.github.io/assistant-ui/?story=consent-dialog--install) |
| [`integration-action-result-dialog`](./docs/components/integration-action-result-dialog.md) / [`integration-docs-dialog`](./docs/components/integration-docs-dialog.md) | The extension-content dialogs: `ActionResultDialog` (HOSTS SurfaceRenderer for declarative result payloads — compose not reinvent, loading/error/retry, typed actions out, per-product chrome slot) · `DocsDialog` (bundle docs tree + app-owned content slot, loading/error/empty) | [stories](https://neuronection.github.io/assistant-ui/?story=integration-docs-dialog--default) |
| [`instance-mode-control`](./docs/components/instance-mode-control.md) | `InstanceModeControl` — controlled §4.5 instance access-mode panel (current mode, open→authenticated with owner credential set, authenticated→open with password + explicit ack, blocked states, audit note) | [stories](https://neuronection.github.io/assistant-ui/?story=instance-mode-control--open) |
| [`login-form`](./docs/components/login-form.md) / [`register-form`](./docs/components/register-form.md) / [`auth-shell`](./docs/components/auth-shell.md) | `LoginForm` — controlled sign-in form (labelled email + password with visibility toggle, loading/error props, register/forgot link slots; no remember-me — HttpOnly sessions are server-owned) · `RegisterForm` — controlled registration form (confirm-password mismatch gate, optional full-name field, min-length hint, login link slot) · `AuthShell` — compact login/register/setup chrome (brand, language picker, home link, footer links/version) | [stories](https://neuronection.github.io/assistant-ui/?story=login-form--default) |
| [`auth-gate`](./docs/components/auth-gate.md) | `AuthGate` — session gate owning the `checking → authenticated \| anonymous` boot machine (identity-auth §4): app-owned `boot` flow + `login`/`checking` nodes in, `resetKey` replay for mid-session 401s and forced drops, `onStatusChange` out | [stories](https://neuronection.github.io/assistant-ui/?story=auth-gate--authenticated) |
| [`sidebar-nav`](./docs/components/sidebar-nav.md) | `SidebarNav` (family-standard vertical nav: groups + sections, badges, controlled active id, pinned secondary items, optional collapsed icon rail with hover flyouts, header/footer slots) | [stories](https://neuronection.github.io/assistant-ui/?story=sidebar-nav--groups-story) |
| [`family-menu`](./docs/components/family-menu.md) | `FamilyMenu` — sidebar family switcher: compact “Explore” trigger with an app-drawer glyph; portaled rich list with the blue lowercase Neuronection wordmark (tinted marks, two-line descriptions, current chip, close button, hub link + optional version) | [stories](https://neuronection.github.io/assistant-ui/?story=family-menu--default) |
| [`user-menu`](./docs/components/user-menu.md) | `UserMenu` (full identity dropdown: avatar/identity trigger + switcher slot + identity header with role badge + status pill + theme/language checkables + app items + logout; composed over `Menu`) | [stories](https://neuronection.github.io/assistant-ui/?story=user-menu--identity-dropdown-story) |
| [`profile-switcher`](./docs/components/profile-switcher.md) | `ProfileSwitcher` — controlled profile switcher (identity-auth §6/§12): current-profile trigger + panel with select, create, rename, set-Default and delete flows; label/icon props with English defaults | [stories](https://neuronection.github.io/assistant-ui/?story=profile-switcher--default) |
| [`model-picker`](./docs/components/model-picker.md) / [`task-assignment-picker`](./docs/components/task-assignment-picker.md) / [`capability-chips`](./docs/components/capability-chips.md) | `ModelPicker` (grouped provider→model combobox, capability chips) · `TaskAssignmentPicker` (task → model mapping rows, capability-filtered, sections + fallback assignment, meta slot) · `CapabilityChips` (cap toggle group / badges, min-selected) | [stories](https://neuronection.github.io/assistant-ui/?story=model-assignment--task-assignment-v2-story) |
| [`model-price-meta`](./docs/components/model-price-meta.md) / [`model-price-table`](./docs/components/model-price-table.md) | `ModelPriceMeta` (effective rate + origin + checked/stale line, Prices link) · `ModelPriceTable` (controlled provider/model/match/rates/origin rows, USD↔micros helpers, Unpriced never $0) | [stories](https://neuronection.github.io/assistant-ui/?story=model-pricing--table) |
| [`model-registry`](./docs/components/model-registry.md) | `ModelRegistry` (provider cards → registered model rows; add/edit in one catalog modal fed by app-fetched remote models; manual id entry; add-all of pending ids) | [stories](https://neuronection.github.io/assistant-ui/?story=model-registry--model-registry-story) |
| [`upload-dropzone`](./docs/components/upload-dropzone.md) / [`file-card`](./docs/components/file-card.md) / [`file-queue`](./docs/components/file-queue.md) | file attachment surface: dropzone (block/row) · card (status, include toggle) · queue (summary + reorder) | [stories](https://neuronection.github.io/assistant-ui/?story=file-surface--dropzones) |
| [`marquee`](./docs/components/marquee.md) | `useMarquee`, `MarqueeSurface`, `MarqueeBand` (rubber-band selection) | [stories](https://neuronection.github.io/assistant-ui/?story=marquee--default) |
| [`portal`](./docs/components/portal.md) / [`theme-scope`](./docs/components/theme-scope.md) / tokens | `Portal` · `ThemeScope` · [token name lists + types](./docs/guides/utilities.md#tokens-entry-point) | [stories](https://neuronection.github.io/assistant-ui/?story=tokens--semantic-tokens) |
| [`logo`](./docs/components/logo.md) / [`about`](./docs/components/about.md) | `NeuronectionMark`, `NeuronectionWordmark`, `Career/Study/Health/DesktopMark` · `AboutPanel` + about-page building blocks (`AboutCard`, `AboutLinkList`, `FamilyBadge`, `SponsorCard`, …) | [stories](https://neuronection.github.io/assistant-ui/?story=about--health-about-page) |

| [`data-table`](./docs/components/data-table.md) / [`scroll-region`](./docs/components/scroll-region.md) / [`pagination`](./docs/components/pagination.md) | `DataTable` (controlled sort/selection/density/data states/mobile cards) · `ScrollRegion` (focusable named scroller) · `Pagination` | [stories](https://neuronection.github.io/assistant-ui/?story=enterprise-kit--default) |
| [`select`](./docs/components/select.md) / [`checkbox`](./docs/components/checkbox.md) / [`radio-group`](./docs/components/radio-group.md) / [`tabs`](./docs/components/tabs.md) | `Select` · `Checkbox` · `RadioGroup` · `Tabs` — labelled native form primitives and accessible tabs | [stories](https://neuronection.github.io/assistant-ui/?story=enterprise-kit--forms) |

API rules: controlled-first, `className` merges (never replaces), `asChild`
where it makes sense, refs forwarded everywhere, English label props with
defaults (translate at call sites), icons as props. No fetching, no stores,
no router — data in, events out.

## Documentation

Guides (`docs/guides/`):

- [Import & theming](./docs/guides/import-and-theming.md) — import paths
  (subpath vs barrel vs app shims), CSS load order, `--as-*` tokens,
  `data-as-*` styling hooks, Vite setup checklist
- [Utilities](./docs/guides/utilities.md) — `searchScore`/`fuzzyScore`
  ranking model, `cn`, the tokens entry point
- [AI settings surfaces](./docs/guides/ai-settings.md) — the providers →
  models → tasks recipe (`ProviderForm`, `ConnectionTestRow`,
  `ModelRegistry`, `TaskAssignmentPicker`) with real app call-sites
- [Chat surfaces](./docs/guides/chat-surfaces.md) — the bubble/sidepanel/
  page assembly from the chat modules: transport adapters, the live tail,
  branching (versioning) contract, composer slots

Per-component reference (`docs/components/<module>.md`): purpose, import
line, props table, controlled contract, i18n contract, snippets,
accessibility notes — every module in the table above links its page.

- [Adopting in an app](./docs/adoption.md) — the install/switchover recipe each family app follows (incl. the TW3 cascade notes)
- [Theming](./docs/theming.md) — tokens, app themes, dark mode, styling hooks
- [Accessibility](./docs/accessibility.md) — the keyboard + ARIA contract per module (test-asserted)
- [Adding a component](./docs/adding-a-component.md) — rules, checklist, required companions
- [Local development](./docs/local-development.md) — live-test library changes in the family apps without publishing
- [Publishing](./docs/publishing.md) — the Changesets release flow and CI setup

## Development

```bash
pnpm install
pnpm dev          # Ladle playground on :61000 (CSS watches alongside)
pnpm test --watch
pnpm verify       # lint + typecheck + test + build
pnpm test:visual  # Playwright screenshots of every story vs committed baselines
```

Releases happen via [Changesets](./CONTRIBUTING.md) — CI publishes, never a
laptop.

## License

Apache-2.0 — same as the family apps this library was extracted from.

- **ImportReviewCard** — review-first import card: file pick, mapped/dropped/warnings/conflicts report, explicit apply. `@neuronection/assistant-ui/import-review-card`.
