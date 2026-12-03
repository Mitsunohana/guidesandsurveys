import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useHref, useNavigate } from 'react-router-dom'
import { amplitude, amplitudeReady } from './amplitude.js'
import SetupForm from './SetupForm.jsx'
import ControlPanel from './ControlPanel.jsx'
import { Home, Dashboard, Projects, Settings, Pricing } from './pages.jsx'
import DomLab from './DomLab.jsx'
import './App.css'

function useLog() {
  const [entries, setEntries] = useState([])
  const log = (msg) =>
    setEntries((e) => [{ t: new Date().toLocaleTimeString(), msg }, ...e].slice(0, 50))
  return [entries, log]
}

export default function App({ config, initialized }) {
  const navigate = useNavigate()
  const base = useHref('/').replace(/\/$/, '')
  const [ready, setReady] = useState(false)
  const [entries, log] = useLog()
  const [toast, setToast] = useState(null)

  // Wire up router + callbacks once G&S is available.
  useEffect(() => {
    if (!initialized) return
    let mounted = true
    amplitudeReady().then((ok) => {
      if (!mounted || !ok) return
      setReady(true)
      log('window.engagement ready')

      // "Use router" link actions navigate in-app instead of reloading.
      window.engagement.setRouter((url) => {
        const target = new URL(url, window.location.href)
        if (target.origin !== window.location.origin) {
          window.location.assign(url)
          return
        }
        const path = target.pathname.startsWith(base)
          ? target.pathname.slice(base.length) || '/'
          : target.pathname
        log(`router -> ${path}${target.search}${target.hash}`)
        navigate(`${path}${target.search}${target.hash}`)
      })

      // Button action "Run callback" with these names.
      window.engagement.addCallback('test_callback', () => {
        log('callback: test_callback fired')
        setToast('test_callback fired')
      })
      window.engagement.addCallback('go_to_pricing', () => {
        log('callback: go_to_pricing fired')
        navigate('/pricing')
      })
    })
    return () => {
      mounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(id)
  }, [toast])

  const track = (eventType, props) => {
    amplitude.track(eventType, props)
    log(`track: ${eventType}${props ? ' ' + JSON.stringify(props) : ''}`)
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand" id="brand-logo">
          G&amp;S Test App
        </div>
        <nav id="main-nav">
          <NavLink to="/" end id="nav-home">Home</NavLink>
          <NavLink to="/dashboard" id="nav-dashboard">Dashboard</NavLink>
          <NavLink to="/projects" id="nav-projects">Projects</NavLink>
          <NavLink to="/settings" id="nav-settings">Settings</NavLink>
          <NavLink to="/pricing" id="nav-pricing">Pricing</NavLink>
          <NavLink to="/dom-lab" id="nav-dom-lab">DOM Lab</NavLink>
        </nav>
        <div className={`status ${ready ? 'ok' : initialized ? 'wait' : 'off'}`} id="sdk-status">
          {ready ? `G&S ready · ${config.serverZone}` : initialized ? 'G&S loading…' : 'Not configured'}
        </div>
      </header>

      <div className="layout">
        <main className="content">
          {!initialized ? (
            <SetupForm config={config} />
          ) : (
            <Routes>
              <Route path="/" element={<Home track={track} />} />
              <Route path="/dashboard" element={<Dashboard track={track} />} />
              <Route path="/projects" element={<Projects track={track} />} />
              <Route path="/settings" element={<Settings track={track} />} />
              <Route path="/pricing" element={<Pricing track={track} />} />
              <Route path="/dom-lab" element={<DomLab track={track} />} />
              <Route path="*"element={<Home track={track} />} />
            </Routes>
          )}
        </main>

        {initialized && (
          <ControlPanel config={config} ready={ready} track={track} log={log} entries={entries} />
        )}
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
