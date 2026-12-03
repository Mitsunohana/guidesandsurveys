import { useState } from 'react'
import { amplitude, clearConfig, saveConfig } from './amplitude.js'

function Section({ title, children }) {
  return (
    <details className="panel-section" open>
      <summary>{title}</summary>
      <div className="panel-body">{children}</div>
    </details>
  )
}

function parseValue(v) {
  if (v === 'true') return true
  if (v === 'false') return false
  if (v !== '' && !Number.isNaN(Number(v))) return Number(v)
  return v
}

export default function ControlPanel({ config, ready, track, log, entries }) {
  const [eventName, setEventName] = useState('Test Event')
  const [eventProps, setEventProps] = useState('{"source":"control_panel"}')
  const [userId, setUserId] = useState(config.userId)
  const [propKey, setPropKey] = useState('plan')
  const [propVal, setPropVal] = useState('premium')
  const [sessKey, setSessKey] = useState('subscriptionTier')
  const [sessVal, setSessVal] = useState('premium')
  const [guideKey, setGuideKey] = useState('')
  const [debug, setDebug] = useState('')

  const eng = () => {
    if (!window.engagement) {
      log('window.engagement is not available yet')
      return null
    }
    return window.engagement
  }

  const run = (label, fn) => {
    try {
      const out = fn()
      log(label)
      return out
    } catch (err) {
      log(`${label} failed: ${err.message}`)
    }
  }

  const sendEvent = () => {
    let props
    try {
      props = eventProps.trim() ? JSON.parse(eventProps) : undefined
    } catch {
      log('Event properties must be valid JSON')
      return
    }
    track(eventName, props)
  }

  const changeUser = () => {
    amplitude.setUserId(userId || undefined)
    saveConfig({ ...config, userId })
    log(`setUserId(${userId || 'undefined'})`)
  }

  const identify = () => {
    const id = new amplitude.Identify().set(propKey, parseValue(propVal))
    amplitude.identify(id)
    log(`identify: ${propKey}=${propVal}`)
  }

  const showDebug = () => {
    const e = eng()
    if (!e) return
    const status = e._debugStatus ? e._debugStatus() : { user: e._?.user }
    const list = e.gs?.list ? e.gs.list() : []
    const callbacks = Object.keys(e._?.callbacks || {})
    setDebug(JSON.stringify({ ...status, list, callbacks }, null, 2))
  }

  const reconfigure = () => {
    clearConfig()
    window.location.href = '/'
  }

  return (
    <aside className="panel" id="gs-control-panel">
      <Section title="Events (trigger on event tracked)">
        <input value={eventName} onChange={(e) => setEventName(e.target.value)} placeholder="event_type" />
        <textarea
          rows={2}
          value={eventProps}
          onChange={(e) => setEventProps(e.target.value)}
          placeholder='{"key":"value"}'
        />
        <button className="primary" onClick={sendEvent}>amplitude.track()</button>
      </Section>

      <Section title="User">
        <div className="row">
          <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="user_id" />
          <button onClick={changeUser}>Set user ID</button>
        </div>
        <div className="row">
          <input value={propKey} onChange={(e) => setPropKey(e.target.value)} placeholder="property" />
          <input value={propVal} onChange={(e) => setPropVal(e.target.value)} placeholder="value" />
        </div>
        <div className="row">
          <button onClick={identify}>identify()</button>
          <button
            onClick={() =>
              eng() && run(`_setUserProperties(${propKey})`, () =>
                window.engagement._setUserProperties({ [propKey]: parseValue(propVal) }),
              )
            }
          >
            _setUserProperties()
          </button>
        </div>
        <button onClick={() => { amplitude.reset(); log('amplitude.reset() (new device ID, no user)') }}>
          amplitude.reset()
        </button>
      </Section>

      <Section title="Session property">
        <div className="row">
          <input value={sessKey} onChange={(e) => setSessKey(e.target.value)} placeholder="key" />
          <input value={sessVal} onChange={(e) => setSessVal(e.target.value)} placeholder="value" />
        </div>
        <button
          onClick={() =>
            eng() && run(`setSessionProperty(${sessKey}, ${sessVal})`, () =>
              window.engagement.setSessionProperty(sessKey, parseValue(sessVal)),
            )
          }
        >
          setSessionProperty()
        </button>
      </Section>

      <Section title="Guides & surveys">
        <div className="row">
          <input value={guideKey} onChange={(e) => setGuideKey(e.target.value)} placeholder="guide/survey key" />
          <button
            onClick={() => eng() && guideKey && run(`gs.show(${guideKey})`, () => window.engagement.gs.show(guideKey))}
          >
            Show
          </button>
        </div>
        <div className="row">
          <button
            onClick={() => eng() && guideKey && run(`gs.reset(${guideKey})`, () => window.engagement.gs.reset(guideKey, 0))}
          >
            Reset
          </button>
          <button onClick={() => eng() && run('gs.closeAll()', () => window.engagement.gs.closeAll())}>
            Close all
          </button>
        </div>
        <div className="row">
          <button
            onClick={() =>
              eng() && window.engagement.decide().then(() => log('decide() refreshed targeting'))
            }
          >
            decide()
          </button>
          <button onClick={showDebug}>Debug status</button>
        </div>
        <div className="row">
          {['auto', 'lightMode', 'darkMode'].map((m) => (
            <button key={m} onClick={() => eng() && run(`setThemeMode(${m})`, () => window.engagement.setThemeMode(m))}>
              {m}
            </button>
          ))}
        </div>
        <p className="hint">
          Callbacks registered: <code>test_callback</code>, <code>go_to_pricing</code>
        </p>
      </Section>

      <Section title="Resource Center">
        <div className="row">
          <button onClick={() => eng() && run('rc.open()', () => window.engagement.rc.open())}>Open</button>
          <button onClick={() => eng() && run('rc.toggle()', () => window.engagement.rc.toggle())}>Toggle</button>
          <button onClick={() => eng() && run('rc.close()', () => window.engagement.rc.close())}>Close</button>
        </div>
      </Section>

      {debug && (
        <Section title="Debug output">
          <pre className="debug">{debug}</pre>
        </Section>
      )}

      <Section title="Log">
        <ul className="log">
          {entries.map((e, i) => (
            <li key={i}>
              <span className="muted">{e.t}</span> {e.msg}
            </li>
          ))}
          {!entries.length && <li className="muted">{ready ? 'No activity yet' : 'Waiting for G&S…'}</li>}
        </ul>
      </Section>

      <button className="link" onClick={reconfigure}>
        Change API key / settings
      </button>
    </aside>
  )
}
