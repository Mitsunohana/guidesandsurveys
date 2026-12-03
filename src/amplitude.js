import * as amplitude from '@amplitude/analytics-browser'
import { plugin as engagementPlugin } from '@amplitude/engagement-browser'

const STORAGE_KEY = 'gs-test-config'

const defaults = {
  apiKey: import.meta.env.VITE_AMPLITUDE_API_KEY || '',
  serverZone: import.meta.env.VITE_AMPLITUDE_SERVER_ZONE || 'US',
  userId: import.meta.env.VITE_AMPLITUDE_USER_ID || '',
  locale: '',
  logLevel: 'Warn',
}

export function loadConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return { ...defaults, ...saved }
  } catch {
    return { ...defaults }
  }
}

export function saveConfig(config) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}

export function clearConfig() {
  localStorage.removeItem(STORAGE_KEY)
}

const LOG_LEVELS = { None: 0, Error: 1, Warn: 2, Verbose: 3, Debug: 4 }

let readyPromise = Promise.resolve(false)

// Browser SDK 2 + G&S plugin. The plugin must be added BEFORE amplitude.init()
// so it boots with the right user/device and sees every tracked event.
export function initAmplitude() {
  const config = loadConfig()
  if (!config.apiKey) return { config, initialized: false }

  amplitude.add(
    engagementPlugin({
      serverZone: config.serverZone,
      ...(config.locale ? { locale: config.locale } : {}),
      options: { logLevel: LOG_LEVELS[config.logLevel] ?? LOG_LEVELS.Warn },
    }),
  )

  readyPromise = amplitude
    .init(config.apiKey, config.userId || undefined, {
      serverZone: config.serverZone,
      logLevel: LOG_LEVELS[config.logLevel] ?? LOG_LEVELS.Warn,
      autocapture: true,
    })
    .promise.then(() => true)

  window.amplitude = amplitude // handy for console testing
  return { config, initialized: true }
}

// Resolves once Analytics has initialized and window.engagement exists.
export async function amplitudeReady() {
  const ok = await readyPromise
  if (!ok) return false
  for (let i = 0; i < 100 && !window.engagement; i++) {
    await new Promise((r) => setTimeout(r, 100))
  }
  return Boolean(window.engagement)
}

export { amplitude }
