# TemplatePromptField

Controlled prompt editor for the restricted persona/skill variable dialect:
plain text only, `{{variable}}` chips inserted at the caret, unknown-token
reporting, a UTF-8 byte budget and a host-owned preview slot. It applies the
same strict token scanner as the family renderer (unclosed openers and
delimiter injection are errors), never renders the value as HTML and never
fetches or resolves variables; the server owns the allowlist and the render.

## import

```ts
import { TemplatePromptField } from '@neuronection/assistant-ui/template-prompt-field'
```

## props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | Controlled prompt text. |
| `onChange` | `(value: string) => void` | — | Called on every edit and chip insertion. |
| `variables` | `TemplateVariable[]` | `[]` | Allowlisted variables rendered as chips. |
| `maxLength` | `number` | `8192` | Hard UTF-8 **byte** cap (also a native `maxLength` code-unit guard). |
| `softMax` | `number` | `4000` | Soft warning threshold in UTF-8 bytes; `0` disables the warning. |
| `label` | `string` | `Instructions` | Visible field label (also the accessible name). |
| `hint` | `string` | plain-text/variables hint | Overrides the default hint. |
| `error` | `string` | — | Host validation error, `role="alert"`, tied by `aria-describedby`. |
| `preview` | `ReactNode` | — | Host preview rendered in a labelled region. |
| `disabled` | `boolean` | `false` | Disabled textarea and chips. |
| `name` | `string` | — | Native form name. |
| `rows` | `number` | `8` | Textarea rows. |
| `id` | `string` | generated | Element id used for label/description wiring. |
| `labels` | `Partial<TemplatePromptFieldLabels>` | — | All strings, including function labels. |
| `className` | `string` | — | Merged onto the root. |

`TemplateVariable` is `{ key, label?, description?, group? }`. `key` is the
server allowlist key inserted as `{{key}}`; `label` is the chip text;
`description` becomes the chip `title`.

## controlled contract

`value`/`onChange` are the only data state; the caret position is remembered
locally so a chip inserts at the user's cursor. Chip buttons:
`onMouseDown` keeps the textarea focused, and a keyboard activation moves focus
back to the textarea after insertion. Inline values are never interpreted:
markup in the text stays text.

Unknown tokens (`{{not-in-variables}}`) and unsupported syntax are reported in a
single `role="alert"` and set `aria-invalid`; the app blocks Save. The field
mirrors the renderer’s contract:

- only `{{ dotted.path }}` is a token, with explicit `[ \t\n\r\f\v]` trimming;
  `{% … %}`, `{# … #}`, expressions, filters and attribute traversal are
  unsupported
- an unclosed `{{`, `{%` or `{#` — and any `{{` left over inside a valid token
  or delimiter injection — is unsupported syntax
- more than **100** substitutions is an error
- the counter and hard/soft caps are **UTF-8 bytes** (8192 hard, 4000 soft);
  an unpaired surrogate is reported as invalid encoding

The counter is a polite live region. The preview is a host slot — render the
persona layer, sample values and token estimate there; do not render the
internal base prompt.

## label / i18n contract

All copy comes from `labels`: `label`, `placeholder`, `hint`,
`variablesLabel`, `variablesHint`, `insertVariable(key)`,
`byteCount(bytes, max)`, `softWarning(max)`, `overLimit(max)`,
`tooManySubstitutions(max)`, `unsupportedSyntax`, `invalidEncoding`,
`unknownTokens(tokens)`, `preview`, `emptyVariables`. Variable names are data.
The default validation messages are built in English; apps translate them by
overriding the corresponding labels.

## examples

```tsx
<TemplatePromptField
  value={instructions}
  onChange={setInstructions}
  variables={[
    { key: 'user.first_name', label: t('variables.firstName') },
    { key: 'now', label: t('variables.now') },
    { key: 'course.name', label: t('variables.course') },
  ]}
  label={t('persona.instructions')}
  hint={t('persona.instructionsHint')}
  error={errors.instructions}
  maxLength={8192}
  softMax={4000}
  preview={<PersonaLayerPreview value={instructions} sample={sampleContext} />}
/>
```

## accessibility

A real `<label htmlFor>` names the textarea; hint, counter and the combined
validation/error messages are wired through `aria-describedby`, with
`aria-invalid` on validation failures and `role="alert"` on the validation and
host-error text. The counter is `aria-live="polite"` and reports UTF-8 bytes.
The variable chips are a labelled `role="group"` of real buttons named
`Insert {{key}}`; Tab reaches them, Enter inserts and returns focus to the
textarea. Plain text means the value is never injected as HTML. Clean under
jest-axe default, over-limit, unknown variables and RTL; see
[accessibility.md](../accessibility.md).

## related

[`textarea`](./textarea.md), [`input`](./input.md),
[`field-label`](./field-label.md), [`chip-list`](./chip-list.md),
[`text-diff-view`](./text-diff-view.md).
