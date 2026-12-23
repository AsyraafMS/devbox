import { useState, type KeyboardEvent } from 'react'
import { JsonTab } from './components/JsonTab'
import { RegexTab } from './components/RegexTab'
import { APP_NAME } from './lib/meta'

const TABS = [
  { id: 'regex', label: 'Regex', Panel: RegexTab },
  { id: 'json', label: 'JSON to Types', Panel: JsonTab },
]

export function App() {
  const [active, setActive] = useState('regex')

  function switchWithArrows(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next = TABS.find((tab) => tab.id !== active)!
    setActive(next.id)
    document.getElementById(`tab-${next.id}`)?.focus()
  }

  return (
    <main className="shell">
      <header>
        <h1>{APP_NAME}</h1>
        <div role="tablist" aria-label="Tools" onKeyDown={switchWithArrows}>
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={id === active}
              aria-controls={`panel-${id}`}
              tabIndex={id === active ? 0 : -1}
              onClick={() => setActive(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>
      {TABS.map(({ id, Panel }) => (
        <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={id !== active}>
          <Panel />
        </div>
      ))}
    </main>
  )
}
