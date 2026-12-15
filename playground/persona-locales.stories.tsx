import { useState } from 'react'
import {
  PersonaLocalesEditor,
  type PersonaLocaleRow,
} from '../src/components/persona-locales'

const baseRows: PersonaLocaleRow[] = [
  {
    locale: 'en',
    name: 'Interview coach',
    description: 'Blunt practice and follow-up questions.',
    languageNotes: 'Use formal address until invited otherwise.',
    source: 'source',
  },
  {
    locale: 'el',
    name: 'Προπονητής συνέντευξης',
    description: 'Εξάσκηση συνέντευξης.',
    source: 'authored',
    status: 'needs-review',
  },
  {
    locale: 'de',
    name: 'Interview-Trainer',
    source: 'machine',
    status: 'published',
  },
  {
    locale: 'fr',
    name: '',
    localized: false,
  },
]

export const Full = () => {
  const [rows, setRows] = useState(baseRows)
  const [active, setActive] = useState('en')
  const [source, setSource] = useState('en')
  return (
    <div style={{ maxWidth: 720, padding: 24 }}>
      <PersonaLocalesEditor
        locales={rows}
        activeLocale={active}
        onActiveLocaleChange={setActive}
        sourceLocale={source}
        onSourceLocaleChange={setSource}
        availableLocales={['it', 'pt', 'zh-Hans']}
        onAddLocale={(locale) =>
          setRows((current) => [...current, { locale, name: '', removable: true }])
        }
        onRemoveLocale={(locale) =>
          setRows((current) => current.filter((row) => row.locale !== locale))
        }
        onChange={(locale, patch) =>
          setRows((current) =>
            current.map((row) =>
              row.locale === locale ? { ...row, ...patch } : row,
            ),
          )
        }
        generateAction={() => {}}
      />
    </div>
  )
}

export const Narrow = () => (
  <div style={{ width: 320, padding: 16 }}>
    <PersonaLocalesEditor
      locales={baseRows}
      activeLocale="el"
      onActiveLocaleChange={() => {}}
      sourceLocale="en"
      onChange={() => {}}
    />
  </div>
)

export const Rtl = () => (
  <div dir="rtl" style={{ maxWidth: 720, padding: 24 }}>
    <PersonaLocalesEditor
      locales={[
        { locale: 'en', name: 'Coach', source: 'source' },
        { locale: 'ar', name: 'مدرب', source: 'authored' },
      ]}
      activeLocale="ar"
      onActiveLocaleChange={() => {}}
      sourceLocale="en"
      onSourceLocaleChange={() => {}}
      onChange={() => {}}
      labels={{ title: 'النسخ المترجمة' }}
    />
  </div>
)

export const Dark = () => (
  <div className="dark" style={{ maxWidth: 720, padding: 24 }}>
    <PersonaLocalesEditor
      locales={baseRows}
      activeLocale="de"
      onActiveLocaleChange={() => {}}
      sourceLocale="en"
      onSourceLocaleChange={() => {}}
      onChange={() => {}}
      generateAction={() => {}}
    />
  </div>
)

export const Generating = () => (
  <div style={{ maxWidth: 720, padding: 24 }}>
    <PersonaLocalesEditor
      locales={baseRows}
      activeLocale="el"
      onActiveLocaleChange={() => {}}
      sourceLocale="en"
      onSourceLocaleChange={() => {}}
      onChange={() => {}}
      generateAction={() => {}}
      generatingLocale="el"
      generationErrors={{ el: 'Could not generate a translation.' }}
    />
  </div>
)

export const ErrorAndDisabled = () => (
  <div style={{ maxWidth: 720, padding: 24 }}>
    <PersonaLocalesEditor
      locales={baseRows}
      activeLocale="en"
      onActiveLocaleChange={() => {}}
      sourceLocale="en"
      onChange={() => {}}
      generateAction={() => {}}
      generateDisabledReason="Feature unavailable in this build."
      error="Could not save locale changes."
      disabled
    />
  </div>
)
