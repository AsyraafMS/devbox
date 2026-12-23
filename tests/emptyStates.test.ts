import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { JsonTab } from '../src/components/JsonTab'
import { RegexTab } from '../src/components/RegexTab'

describe('empty states', () => {
  it('regex tab asks for a pattern and shows no match count', () => {
    const html = renderToStaticMarkup(createElement(RegexTab))
    expect(html).toContain('Type a pattern to see it explained.')
    expect(html).not.toContain('No matches')
  })

  it('JSON tab asks for JSON and shows no type', () => {
    const html = renderToStaticMarkup(createElement(JsonTab))
    expect(html).toContain('Paste JSON to get a type.')
    expect(html).not.toContain('type Root')
  })
})
