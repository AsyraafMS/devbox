import { useState } from 'react'
import { jsonToTs } from '../lib/jsonToTs'

function convert(source: string): { output: string; error: string } {
  if (source.trim() === '') return { output: '', error: '' }
  try {
    return { output: jsonToTs(JSON.parse(source)), error: '' }
  } catch (error) {
    return { output: '', error: (error as Error).message }
  }
}

export function JsonTab() {
  const [source, setSource] = useState('')
  const { output, error } = convert(source)

  return (
    <div className="columns">
      <div className="stack">
        <textarea
          className="field"
          aria-label="JSON"
          aria-invalid={error !== ''}
          aria-describedby="json-error"
          placeholder='{"id": 1, "tags": ["a"]}'
          rows={8}
          spellCheck={false}
          value={source}
          onChange={(event) => setSource(event.target.value)}
        />
        <p id="json-error" className="error" role="status">
          {error}
        </p>
      </div>
      <section className="card" aria-label="TypeScript type">
        {output === '' ? (
          <p className="placeholder">Paste JSON to get a type.</p>
        ) : (
          <pre className="type">{output}</pre>
        )}
      </section>
    </div>
  )
}
