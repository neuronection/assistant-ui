import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const STYLES = 'dist/styles.css'
const hasStyles = existsSync(STYLES)

describe.skipIf(!hasStyles)('dist/styles.css contract', () => {
  const css = hasStyles ? readFileSync(STYLES, 'utf8') : ''

  it('contains no cascade layers (TW3 apps must not be overridden by preflight)', () => {
    expect(css).not.toContain('@layer')
  })

  it('defines the semantic token defaults on :root', () => {
    for (const token of [
      '--as-primary',
      '--as-primary-fg',
      '--as-secondary',
      '--as-surface',
      '--as-surface-raised',
      '--as-border',
      '--as-fg',
      '--as-muted-fg',
      '--as-danger',
      '--as-danger-fg',
      '--as-ai',
      '--as-focus-ring',
      '--as-radius',
    ]) {
      expect(css).toContain(token)
    }
  })

  it('components consume tokens via var() (themeable by override)', () => {
    expect(css).toMatch(/bg-\\\[var\\\(--as-primary\\\)/)
    expect(css).toMatch(/text-\\\[var\\\(--as-primary-fg\\\)/)
    expect(css).toMatch(/border-\\\[var\\\(--as-border\\\)/)
  })

  it('ships the family scrollbar contract (slim pill + standard fallback)', () => {
    expect(css).toContain('--as-scrollbar-size')
    expect(css).toContain('--as-scrollbar-thumb-hover')
    expect(css).toContain('--as-scrollbar-thumb-active')
    expect(css).toMatch(/::-webkit-scrollbar\{[^}]*width:var\(--as-scrollbar-size\)/)
    expect(css).toMatch(/::-webkit-scrollbar-thumb\{[^}]*background-clip:content-box/)
    expect(css).toMatch(/@supports not selector\(::-webkit-scrollbar\)/)
    expect(css).toMatch(/scrollbar-width:thin/)
    expect(css).toMatch(/scrollbar-color:var\(--as-scrollbar-thumb\)/)
  })

  it('defines the animation utility classes', () => {
    expect(css).toContain('as-anim-modal')
    expect(css).toContain('as-anim-fade')
    expect(css).toContain('as-anim-pop')
  })

  it('settings-shell keys its modes off its own width (container query), not the viewport', () => {
    expect(css).toMatch(/data-as=.?settings-shell.?\]\{container-type:inline-size/)
    expect(css).toMatch(/@container\s*\(min-width:\s*48rem\)/)
    expect(css).not.toMatch(
      new RegExp('@media \\(min-width: 64rem\\)\\s*\\{\\s*\\[data-as=.?settings-shell'),
    )
  })
})
