import { useState } from 'react'

// Pages with stable element IDs so guides can pin tooltips/hotspots to them.

export function Home({ track }) {
  return (
    <section>
      <h1 id="home-title">Welcome back</h1>
      <p className="muted">Use this page for "immediately" or page-load triggers on <code>/</code>.</p>
      <div className="grid">
        <div className="card" id="card-getting-started">
          <h3>Getting started</h3>
          <p>Pin a checklist or tooltip here.</p>
          <button id="btn-get-started" onClick={() => track('Get Started Clicked')}>
            Get started
          </button>
        </div>
        <div className="card" id="card-whats-new">
          <h3>What&apos;s new</h3>
          <p>Good target for an announcement banner.</p>
          <button id="btn-whats-new" onClick={() => track('Whats New Viewed')}>
            See what&apos;s new
          </button>
        </div>
        <div className="card" id="card-feedback">
          <h3>Feedback</h3>
          <p>Trigger an NPS or CSAT survey from here.</p>
          <button id="btn-feedback" onClick={() => track('Feedback Requested')}>
            Give feedback
          </button>
        </div>
      </div>
    </section>
  )
}

export function Dashboard({ track }) {
  const stats = [
    ['Active users', '12,408'],
    ['Conversion', '4.2%'],
    ['Retention D7', '38%'],
    ['Revenue', '$84.1k'],
  ]
  return (
    <section>
      <h1 id="dashboard-title">Dashboard</h1>
      <div className="grid stats">
        {stats.map(([k, v], i) => (
          <div className="card stat" id={`stat-${i}`} key={k}>
            <div className="muted">{k}</div>
            <div className="big">{v}</div>
          </div>
        ))}
      </div>
      <div className="card" id="chart-area">
        <h3>Weekly activity</h3>
        <div className="bars">
          {[40, 65, 50, 80, 72, 90, 60].map((h, i) => (
            <div key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
        <button id="btn-export" onClick={() => track('Report Exported', { format: 'csv' })}>
          Export report
        </button>
      </div>
    </section>
  )
}

export function Projects({ track }) {
  const [items, setItems] = useState(['Onboarding revamp', 'Pricing test', 'Mobile launch'])
  const [name, setName] = useState('')
  const add = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setItems([...items, name.trim()])
    track('Project Created', { name: name.trim(), count: items.length + 1 })
    setName('')
  }
  return (
    <section>
      <h1 id="projects-title">Projects</h1>
      <form className="row" onSubmit={add} id="new-project-form">
        <input
          id="input-project-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New project name"
        />
        <button id="btn-create-project" className="primary" type="submit">
          Create project
        </button>
      </form>
      <ul className="list" id="project-list">
        {items.map((p, i) => (
          <li key={p + i} id={`project-${i}`}>
            <span>{p}</span>
            <button onClick={() => track('Project Opened', { name: p })}>Open</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Settings({ track }) {
  const [dark, setDark] = useState(false)
  const [email, setEmail] = useState(true)
  return (
    <section>
      <h1 id="settings-title">Settings</h1>
      <div className="card" id="settings-panel">
        <label className="toggle" id="toggle-dark">
          <input
            type="checkbox"
            checked={dark}
            onChange={(e) => {
              setDark(e.target.checked)
              track('Setting Changed', { setting: 'dark_mode', value: e.target.checked })
            }}
          />
          Dark mode
        </label>
        <label className="toggle" id="toggle-email">
          <input
            type="checkbox"
            checked={email}
            onChange={(e) => {
              setEmail(e.target.checked)
              track('Setting Changed', { setting: 'email_notifications', value: e.target.checked })
            }}
          />
          Email notifications
        </label>
        <button id="btn-save-settings" className="primary" onClick={() => track('Settings Saved')}>
          Save settings
        </button>
      </div>
    </section>
  )
}

export function Pricing({ track }) {
  const plans = [
    ['Starter', '$0', 'starter'],
    ['Growth', '$49', 'growth'],
    ['Enterprise', 'Custom', 'enterprise'],
  ]
  return (
    <section>
      <h1 id="pricing-title">Pricing</h1>
      <div className="grid">
        {plans.map(([n, price, key]) => (
          <div className="card" id={`plan-${key}`} key={key}>
            <h3>{n}</h3>
            <div className="big">{price}</div>
            <button
              id={`btn-upgrade-${key}`}
              className="primary"
              onClick={() => track('Upgrade Clicked', { plan: key })}
            >
              Choose {n}
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
