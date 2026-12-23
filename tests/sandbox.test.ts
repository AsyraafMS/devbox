import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const SRC = fileURLToPath(new URL('../src', import.meta.url))
const FORBIDDEN = /eval\(|new Function|dangerouslySetInnerHTML/

describe('guardrail: no dynamic code or raw HTML', () => {
  it('no file under src/ uses eval, new Function or dangerouslySetInnerHTML', () => {
    const files = readdirSync(SRC, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
    expect(files.length).toBeGreaterThan(0)
    expect(files.filter((file) => FORBIDDEN.test(readFileSync(file, 'utf8')))).toEqual([])
  })

  it.each(['eval("1")', 'new Function("x")', '<p dangerouslySetInnerHTML={x} />'])('rejects %s', (code) => {
    expect(code).toMatch(FORBIDDEN)
  })
})
