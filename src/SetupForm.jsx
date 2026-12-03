import { useState } from 'react'
import { saveConfig } from './amplitude.js'

export default function SetupForm({ config }) {
  const [form, setForm] = useState(config)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    saveConfig({ ...form, apiKey: form.apiKey.trim(), userId: form.userId.trim() })
    window.location.reload()
  }

  return (
    <form className="card setup" onSubmit={submit}>
      <h1>Connect an Amplitude project</h1>
      <p>
        Enter the API key of the project where your guides and surveys live. Settings are saved in
        this browser&apos;s localStorage. You can also set <code>VITE_AMPLITUDE_API_KEY</code> in{' '}
        <code>.env.local</code>.
      </p>
      <label>
        API key
        <input value={form.apiKey} onChange={set('apiKey')} placeholder="Project API key" required />
      </label>
      <label>
        Server zone
        <select value={form.serverZone} onChange={set('serverZone')}>
          <option value="US">US</option>
          <option value="EU">EU</option>
        </select>
      </label>
      <label>
        User ID (optional)
        <input value={form.userId} onChange={set('userId')} placeholder="e.g. test-user-1" />
      </label>
      <label>
        Locale (optional)
        <input value={form.locale} onChange={set('locale')} placeholder="e.g. fr" />
      </label>
      <label>
        Log level
        <select value={form.logLevel} onChange={set('logLevel')}>
          {['None', 'Error', 'Warn', 'Verbose', 'Debug'].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      <button type="submit" className="primary">Save and load G&amp;S</button>
    </form>
  )
}
