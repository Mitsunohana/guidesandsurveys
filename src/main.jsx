import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { initAmplitude } from './amplitude.js'

// Initialize Analytics + Guides and Surveys once, outside React,
// so StrictMode double-renders can't boot the SDK twice.
const { config, initialized } = initAmplitude()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App config={config} initialized={initialized} />
    </BrowserRouter>
  </StrictMode>,
)
