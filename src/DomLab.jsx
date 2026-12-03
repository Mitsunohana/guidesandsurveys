import { useEffect, useRef, useState } from 'react'

// Test page for tooltip re-anchoring when the pin target leaves and rejoins the DOM.
// Pin the guide to #dom-lab-target (or the CSS selector shown on the page).

const MODES = {
  attached: 'Attached + visible',
  removed: 'Removed from DOM',
  display: 'display: none',
  visibility: 'visibility: hidden',
  zero: 'Collapsed to 0x0',
}

export default function DomLab({ track }) {
  const [mode, setMode] = useState('attached')
  const [nodeVersion, setNodeVersion] = useState(1) // bump = brand-new DOM node, same id
  const [auto, setAuto] = useState(false)
  const [interval, setIntervalSec] = useState(5)
  const [delay, setDelay] = useState(3)
  const [events, setEvents] = useState([])
  const timer = useRef(null)
  const modeRef = useRef(mode)
  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  const note = (msg) => {
    setEvents((e) => [{ t: new Date().toLocaleTimeString(), msg }, ...e].slice(0, 30))
    track('DOM Lab Changed', { action: msg })
  }

  const apply = (next) => {
    setMode(next)
    note(MODES[next])
  }

  const replaceNode = () => {
    setMode('attached')
    setNodeVersion((v) => v + 1)
    note('Replaced with a new node (same id)')
  }

  const detachThenReattach = () => {
    apply('removed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setMode('attached')
      setNodeVersion((v) => v + 1)
      note(`Re-attached after ${delay}s`)
    }, delay * 1000)
  }

  // Auto-toggle: remove / re-attach on a loop.
  useEffect(() => {
    if (!auto) return
    const id = setInterval(() => {
      const next = modeRef.current === 'removed' ? 'attached' : 'removed'
      setMode(next)
      if (next === 'attached') setNodeVersion((v) => v + 1)
      setEvents((e) =>
        [{ t: new Date().toLocaleTimeString(), msg: `Auto: ${MODES[next]}` }, ...e].slice(0, 30),
      )
    }, Math.max(1, interval) * 1000)
    return () => clearInterval(id)
  }, [auto, interval])

  useEffect(() => () => clearTimeout(timer.current), [])

  // Live DOM check so you can confirm what the SDK sees.
  const [domState, setDomState] = useState('')
  useEffect(() => {
    const check = () => {
      const el = document.getElementById('dom-lab-target')
      if (!el) return setDomState('not in DOM')
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      setDomState(
        `in DOM · ${Math.round(r.width)}x${Math.round(r.height)} · display:${cs.display} · visibility:${cs.visibility}`,
      )
    }
    check()
    const id = setInterval(check, 300)
    return () => clearInterval(id)
  }, [])

  const style =
    mode === 'display'
      ? { display: 'none' }
      : mode === 'visibility'
        ? { visibility: 'hidden' }
        : mode === 'zero'
          ? { width: 0, height: 0, padding: 0, border: 0, overflow: 'hidden' }
          : undefined

  return (
    <section>
      <h1 id="dom-lab-title">DOM Lab</h1>
      <p className="muted">
        Pin a tooltip to <code>#dom-lab-target</code>, then remove or hide the target and bring it
        back to check whether the tooltip comes back.
      </p>

      <div className="card dom-lab-stage">
        <div className="dom-lab-slot">
          {mode !== 'removed' && (
            <button
              key={nodeVersion}
              id="dom-lab-target"
              className="primary dom-lab-target"
              data-testid="dom-lab-target"
              style={style}
              onClick={() => track('DOM Lab Target Clicked', { node_version: nodeVersion })}
            >
              Tooltip target
            </button>
          )}
        </div>
        <div className="dom-lab-meta">
          <div><strong>Mode:</strong> {MODES[mode]}</div>
          <div><strong>Node version:</strong> {nodeVersion}</div>
          <div id="dom-lab-state"><strong>Live:</strong> {domState}</div>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h3>Remove / re-attach</h3>
          <div className="dom-lab-buttons">
            <button id="dom-lab-remove" onClick={() => apply('removed')}>Remove from DOM</button>
            <button
              id="dom-lab-attach"
              onClick={() => {
                setMode('attached')
                setNodeVersion((v) => v + 1)
                note('Re-attached (new node)')
              }}
            >
              Re-attach
            </button>
            <button id="dom-lab-replace" onClick={replaceNode}>Replace node, same id</button>
          </div>
          <div className="row">
            <label className="inline">
              Delay (s)
              <input type="number" min="1" value={delay} onChange={(e) => setDelay(Number(e.target.value))} />
            </label>
            <button id="dom-lab-detach-reattach" onClick={detachThenReattach}>
              Remove, re-attach after delay
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Hide without removing</h3>
          <div className="dom-lab-buttons">
            <button id="dom-lab-display" onClick={() => apply('display')}>display: none</button>
            <button id="dom-lab-visibility" onClick={() => apply('visibility')}>visibility: hidden</button>
            <button id="dom-lab-zero" onClick={() => apply('zero')}>Collapse to 0x0</button>
            <button id="dom-lab-show" onClick={() => apply('attached')}>Show again</button>
          </div>
        </div>

        <div className="card">
          <h3>Auto-toggle</h3>
          <div className="row">
            <label className="inline">
              Every (s)
              <input type="number" min="1" value={interval} onChange={(e) => setIntervalSec(Number(e.target.value))} />
            </label>
            <button id="dom-lab-auto" className={auto ? 'primary' : ''} onClick={() => setAuto((a) => !a)}>
              {auto ? 'Stop' : 'Start'} remove/re-attach loop
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Timeline</h3>
        <ul className="log">
          {events.map((e, i) => (
            <li key={i}>
              <span className="muted">{e.t}</span> {e.msg}
            </li>
          ))}
          {!events.length && <li className="muted">No changes yet</li>}
        </ul>
      </div>
    </section>
  )
}
