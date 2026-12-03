// ============================================================
// MobileBottomNav — Floating pill bottom nav with raised active circle
// Rendered only on mobile viewports (<= 768px) via CSS
// ============================================================
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import './mobile-nav.css'

export interface MobileNavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

export default function MobileBottomNav({ items }: { items: MobileNavItem[] }) {
  return (
    <div className="wm-mobile-nav-wrap">
      <nav className="wm-mobile-nav" aria-label="Mobile quick navigation">
        {items.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `wm-mobile-nav-item${isActive ? ' active' : ''}`}
          >
            <span className="wm-mobile-nav-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span className="wm-mobile-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

