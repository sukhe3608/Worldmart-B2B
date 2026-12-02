import '@/styles/global.css'
import '@/styles/typography.css'
import '@/styles/components.css'
import '@/styles/portal.css'
import '@/styles/motion.css'
import '@/styles/invoice.css'
import '@/styles/print.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
)
