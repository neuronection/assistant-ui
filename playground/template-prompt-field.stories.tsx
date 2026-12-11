import * as React from 'react'
import {
  TemplatePromptField,
  type TemplateVariable,
} from '../src/components/template-prompt-field'

const variables: TemplateVariable[] = [
  { key: 'now', label: 'Now' },
  { key: 'today', label: 'Today' },
  { key: 'user.first_name', label: 'First name' },
  { key: 'locale', label: 'Locale' },
  { key: 'course.name', label: 'Course' },
  { key: 'response_language', label: 'Reply language' },
]

function Controlled({
  initial = '',
  ...props
}: Partial<React.ComponentProps<typeof TemplatePromptField>> & { initial?: string }) {
  const [value, setValue] = React.useState(initial)
  return <TemplatePromptField value={value} onChange={setValue} {...props} />
}

export const Default = () => (
  <div style={{ width: 560 }}>
    <Controlled
      variables={variables}
      initial="You are a patient study tutor. Address {{user.first_name}} and keep answers short."
      preview={
        <p>
          You are a patient study tutor. Address Ada and keep answers short.
        </p>
      }
    />
  </div>
)

export const UnknownTokens = () => (
  <div style={{ width: 560 }}>
    <Controlled
      variables={variables}
      initial="Hello {{nope}} and {{env.SECRET}}."
      error="Fix the variables before saving."
    />
  </div>
)

export const Unclosed = () => (
  <div style={{ width: 560 }}>
    <Controlled
      variables={variables}
      initial="Hello {{user.first_name and {% if user"
    />
  </div>
)

export const OverBudget = () => (
  <div style={{ width: 560 }}>
    <Controlled variables={variables} initial={'x'.repeat(4200)} />
  </div>
)

export const Narrow = () => (
  <div style={{ width: 320 }}>
    <Controlled variables={variables} initial="Address {{user.first_name}}." />
  </div>
)

export const Rtl = () => (
  <div dir="rtl" style={{ width: 560 }}>
    <Controlled
      variables={variables}
      initial="خاطب {{user.first_name}} بلطف."
      preview={<p>خاطب Ada بلطف.</p>}
    />
  </div>
)

export const Dark = () => (
  <div className="dark" style={{ width: 560 }}>
    <Controlled
      variables={variables}
      initial="Address {{user.first_name}} and use {{locale}}."
      preview={<p>Address Ada and use el-GR.</p>}
    />
  </div>
)
