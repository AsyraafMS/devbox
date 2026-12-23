import { describe, expect, it } from 'vitest'
import { explainRegex, matchSpans } from '../src/lib/regexExplain'

const pairs = (pattern: string) => explainRegex(pattern).map((t) => [t.kind, t.text])

describe('explainRegex', () => {
  it.each<[string, string[][]]>([
    ['\\d{3}', [['escape', '\\d'], ['quantifier', '{3}']]],
    ['^a|b$', [['anchor', '^'], ['literal', 'a'], ['alternation', '|'], ['literal', 'b'], ['anchor', '$']]],
    ['[a-z]+', [['class', '[a-z]'], ['quantifier', '+']]],
    ['abc', [['literal', 'abc']]],
    ['abc+?', [['literal', 'ab'], ['literal', 'c'], ['quantifier', '+?']]],
    ['(?<y>\\d)\\k<y>', [['group', '(?<y>'], ['escape', '\\d'], ['group', ')'], ['escape', '\\k<y>']]],
    ['(?<!a)b', [['group', '(?<!'], ['literal', 'a'], ['group', ')'], ['literal', 'b']]],
    ['[\\]([{]\\(', [['class', '[\\]([{]'], ['escape', '\\(']]],
    ['\\bx.', [['anchor', '\\b'], ['literal', 'x'], ['class', '.']]],
    ['\\x41\\u0042', [['escape', '\\x41'], ['escape', '\\u0042']]],
    ['a{x}', [['literal', 'a{x}']]],
    ['', []],
  ])('splits %s', (pattern, expected) => {
    expect(pairs(pattern)).toEqual(expected)
  })

  it.each(['(a', 'a)', '[a', 'a{2', 'a\\'])('throws on %s', (pattern) => {
    expect(() => explainRegex(pattern)).toThrow(Error)
  })

  it('gives every token a meaning', () => {
    const tokens = explainRegex('^(?:a|[^b])*(?=c)(?<n>\\w{2,}?)\\1\\q$')
    expect(tokens.filter((t) => t.meaning === '')).toEqual([])
  })
})

describe('matchSpans', () => {
  it('returns start and end of every match', () => {
    expect(matchSpans('\\d{3}-\\d{4}', 'call 555-1234 now')).toEqual([[5, 13]])
    expect(matchSpans('a', 'banana')).toEqual([[1, 2], [3, 4], [5, 6]])
  })

  it('returns nothing without a match or without a pattern', () => {
    expect(matchSpans('z', 'banana')).toEqual([])
    expect(matchSpans('', 'banana')).toEqual([])
  })

  it('terminates on zero-length matches', () => {
    expect(matchSpans('x*', 'ab')).toEqual([[0, 0], [1, 1], [2, 2]])
  })

  it('throws on a pattern the engine rejects', () => {
    expect(() => matchSpans('+', 'a')).toThrow(Error)
  })
})
