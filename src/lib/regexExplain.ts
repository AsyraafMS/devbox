export type TokenKind = 'literal' | 'escape' | 'class' | 'quantifier' | 'anchor' | 'group' | 'alternation'

export interface Token {
  kind: TokenKind
  text: string
  meaning: string
}

const ESCAPES: Record<string, string> = {
  d: 'a digit, 0 to 9',
  D: 'any character except a digit',
  w: 'a letter, digit or underscore',
  W: 'any character except a letter, digit or underscore',
  s: 'a whitespace character',
  S: 'any character except whitespace',
  n: 'a newline',
  r: 'a carriage return',
  t: 'a tab',
  v: 'a vertical tab',
  f: 'a form feed',
  '0': 'a null character',
}

const GROUPS: Record<string, string> = {
  '(': 'start of a capturing group',
  '(?:': 'start of a group that does not capture',
  '(?=': 'start of a lookahead: what follows must match this',
  '(?!': 'start of a negative lookahead: what follows must not match this',
  '(?<=': 'start of a lookbehind: what comes before must match this',
  '(?<!': 'start of a negative lookbehind: what comes before must not match this',
  ')': 'end of the group',
}

const ANCHORS: Record<string, string> = {
  '^': 'the start of the text',
  $: 'the end of the text',
  '\\b': 'a word boundary',
  '\\B': 'a position that is not a word boundary',
}

const show = (noun: string, text: string) => (text === ' ' ? 'a space' : `${noun} "${text}"`)

function describeEscape(text: string): string {
  const body = text.slice(1)
  if (/^[1-9]/.test(body)) return `the same text that group ${body} matched`
  if (body.startsWith('k<')) return `the same text that group ${body.slice(2, -1)} matched`
  if (/^(x..|u....)$/.test(body)) return `the character with hex code ${body.slice(1)}`
  if (/^c.$/.test(body)) return `the control character Ctrl+${body[1].toUpperCase()}`
  return ESCAPES[body] ?? show('the character', body)
}

function describeClass(text: string): string {
  const negated = text[1] === '^'
  const body = text.slice(negated ? 2 : 1, -1)
  if (body === '') return negated ? 'any character' : 'an empty set, which never matches'
  const atom = '\\\\(?:x[\\da-fA-F]{2}|u[\\da-fA-F]{4}|c[a-zA-Z]|[^])|[^]'
  const describeAtom = (part: string) => {
    if (part === '\\b') return 'a backspace'
    return part.length > 1 && part[0] === '\\' ? describeEscape(part) : part === ' ' ? 'a space' : `"${part}"`
  }
  const items = Array.from(body.matchAll(new RegExp(`(${atom})(?:-(${atom}))?`, 'gu')), ([, from, to]) =>
    to === undefined ? describeAtom(from) : `${describeAtom(from)} to ${describeAtom(to)}`,
  )
  return `${negated ? 'any character except' : 'one of'}: ${items.join(', ')}`
}

function describeQuantifier(text: string): string {
  const lazy = text.length > 1 && text.endsWith('?')
  const base = lazy ? text.slice(0, -1) : text
  const suffix = lazy ? ', as few as possible' : ''
  if (base === '*') return `zero or more times${suffix}`
  if (base === '+') return `one or more times${suffix}`
  if (base === '?') return `zero or one time${suffix}`
  const [min, max] = base.slice(1, -1).split(',')
  if (max === undefined) return `exactly ${min} ${min === '1' ? 'time' : 'times'}${suffix}`
  return (max === '' ? `${min} or more times` : `${min} to ${max} times`) + suffix
}

function describeGroup(text: string): string {
  if (GROUPS[text]) return GROUPS[text]
  if (text.startsWith('(?<')) return `start of a capturing group named ${text.slice(3, -1)}`
  return `start of a group with changed flags: ${text.slice(2, -1)}`
}

const literal = (text: string): Token => ({ kind: 'literal', text, meaning: show('the text', text) })

const RULES: Array<[TokenKind, RegExp, (text: string) => string]> = [
  ['quantifier', /(?:[*+?]|\{\d+(?:,\d*)?\})\??/y, describeQuantifier],
  ['class', /\[(?:\\[^]|[^\]\\])*\]/y, describeClass],
  ['class', /\./y, () => 'any character except a line break'],
  ['anchor', /[$^]|\\[bB]/y, (text) => ANCHORS[text]],
  ['alternation', /\|/y, () => 'or: match the left side or the right side'],
  ['group', /\((?:\?(?:[:=!]|<[=!]|<[^>]+>|[ims]*(?:-[ims]*)?:))?|\)/y, describeGroup],
  ['escape', /\\(?:x[\da-fA-F]{2}|u[\da-fA-F]{4}|c[a-zA-Z]|k<[^>]+>|[1-9]\d*|[^])/y, describeEscape],
]

function readToken(pattern: string, at: number): Token {
  for (const [kind, rule, describe] of RULES) {
    rule.lastIndex = at
    const text = rule.exec(pattern)?.[0]
    if (text !== undefined) return { kind, text, meaning: describe(text) }
  }
  return literal(String.fromCodePoint(pattern.codePointAt(at)!))
}

export function explainRegex(pattern: string): Token[] {
  const tokens: Token[] = []
  let openGroups = 0

  for (let at = 0; at < pattern.length; ) {
    const token = readToken(pattern, at)
    const { kind, text } = token

    if (kind === 'literal' && text === '\\') throw new Error('Trailing backslash')
    if (kind === 'literal' && text === '[') throw new Error('Unclosed [')
    if (kind === 'literal' && text === '{' && !pattern.includes('}', at)) throw new Error('Unclosed {')
    if (kind === 'group') openGroups += text === ')' ? -1 : 1
    if (openGroups < 0) throw new Error('Unmatched )')

    const previous = tokens.at(-1)
    if (previous?.kind === 'literal' && kind === 'literal') {
      tokens[tokens.length - 1] = literal(previous.text + text)
    } else {
      if (previous?.kind === 'literal' && kind === 'quantifier') {
        const chars = Array.from(previous.text)
        const repeated = chars.pop()!
        if (chars.length > 0) tokens.splice(-1, 1, literal(chars.join('')), literal(repeated))
      }
      tokens.push(token)
    }
    at += text.length
  }

  if (openGroups > 0) throw new Error('Unclosed (')
  return tokens
}

export function matchSpans(pattern: string, sample: string): Array<[number, number]> {
  if (pattern === '') return []
  return Array.from(sample.matchAll(new RegExp(pattern, 'g')), (m) => [m.index, m.index + m[0].length])
}
