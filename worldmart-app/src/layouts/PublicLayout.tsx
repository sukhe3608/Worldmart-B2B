import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import MobileBottomNav from '@/components/MobileBottomNav'
import { HomeIcon, GridIcon, CartIcon, UserIcon } from '@/components/Icons'
import './layouts.css'

export default function PublicLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()

  return (
    <div className="public-layout">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <main id="main-content" key={pathname} className="wm-route-enter">{children}</main>
      <MobileBottomNav
        items={[
          { to: '/', label: 'Home', icon: <HomeIcon size={20} />, end: true },
          { to: '/products', label: 'Products', icon: <GridIcon size={20} /> },
          { to: '/buyer/cart', label: 'Cart', icon: <CartIcon size={20} /> },
          { to: '/account', label: 'Account', icon: <UserIcon size={20} /> },
        ]}
      />
    </div>
  )
}
