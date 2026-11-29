import type { ReactNode } from 'react'
import './layouts.css'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-layout">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <main id="main-content">{children}</main>
    </div>
  )
}

