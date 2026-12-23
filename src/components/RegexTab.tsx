import { useState, type ReactNode } from 'react'
import { explainRegex, matchSpans, type Token } from '../lib/regexExplain'

type Analysis = { ok: true; tokens: Token[]; spans: Array<[number, number]> } | { ok: false; error: string }

function analyze(pattern: string, sample: string): Analysis {
  try {
    return { ok: true, tokens: explainRegex(pattern), spans: matchSpans(pattern, sample) }
  } catch (error) {
    return { ok: false, error: (error as Error).message.replace(/^Invalid regular expression: .*: /s, '') }
  }
}

function highlight(sample: string, spans: Array<[number, number]>): ReactNode[] {
  const parts: ReactNode[] = []
  let end = 0
  for (const [from, to] of spans) {
    if (from === to) continue
    parts.push(sample.slice(end, from), <mark key={from}>{sample.slice(from, to)}</mark>)
    end = to
  }
  return [...parts, sample.slice(end)]
}

function matchLabel(count: number): string {
  if (count === 0) return 'No matches'
  return count === 1 ? '1 match' : `${count} matches`
}

export function RegexTab() {
  const [pattern, setPattern] = useState('')
  const [sample, setSample] = useState('')
  const analysis = analyze(pattern, sample)
  const isEmpty = pattern === '' || sample === ''

  return (
    <div className="columns">
      <div className="stack">
        <input
          className="field"
          aria-label="Regex pattern"
          aria-invalid={!analysis.ok}
          aria-describedby="pattern-error"
          placeholder="\d{3}-\d{4}"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          value={pattern}
          onChange={(event) => setPattern(event.target.value)}
        />
        <p id="pattern-error" className="error" role="status">
          {analysis.ok ? '' : analysis.error}
        </p>
        <textarea
          className="field"
          aria-label="Sample text"
          placeholder="Sample text"
          rows={8}
          spellCheck={false}
          value={sample}
          onChange={(event) => setSample(event.target.value)}
        />
        {analysis.ok && sample !== '' && (
          <pre className="output" data-testid="highlights">
            {highlight(sample, analysis.spans)}
          </pre>
        )}
      </div>
      <section className="card" aria-label="Explanation">
        {!analysis.ok && <p className="placeholder">Fix the pattern to see it explained.</p>}
        {analysis.ok && isEmpty && <p className="placeholder">Type a pattern to see it explained.</p>}
        {analysis.ok && !isEmpty && (
          <>
            <p className="count">{matchLabel(analysis.spans.length)}</p>
            <ol className="tokens">
              {analysis.tokens.map((token, index) => (
                <li key={index}>
                  <code>{token.text}</code>
                  <span className="kind">{token.kind}</span>
                  <span className="meaning">{token.meaning}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </div>
  )
}
