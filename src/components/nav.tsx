'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const links = [
  { href: '/dashboard', label: 'Inicio', icon: '🏠' },
  { href: '/chat', label: 'Nueva campaña', icon: '✏️' },
  { href: '/campaigns', label: 'Campañas', icon: '📋' },
  { href: '/pieces', label: 'Piezas', icon: '🖼️' },
  { href: '/memory', label: 'Memoria', icon: '💭' },
  { href: '/brand-brain', label: 'Marca', icon: '🧠' },
]

export function Nav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="nav-sidebar">
        <div className="nav-logo">🐾 locitos</div>
        <ul className="nav-links">
          {links.map(({ href, label, icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={`nav-link ${pathname === href ? 'active' : ''}`}
              >
                <span className="nav-icon">{icon}</span>
                <span className="nav-label">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile top bar */}
      <header className="nav-mobile-header">
        <span className="nav-logo">🐾 locitos</span>
        <button
          className="nav-hamburger"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menú"
        >
          {open ? '✕' : '☰'}
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="nav-drawer" onClick={() => setOpen(false)}>
          <ul className="nav-drawer-links">
            {links.map(({ href, label, icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={`nav-link ${pathname === href ? 'active' : ''}`}
                >
                  <span className="nav-icon">{icon}</span>
                  <span className="nav-label">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="nav-bottom">
        {links.map(({ href, label, icon }) => (
          <Link
            key={href}
            href={href}
            className={`nav-bottom-item ${pathname === href ? 'active' : ''}`}
          >
            <span className="nav-icon">{icon}</span>
            <span className="nav-bottom-label">{label}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}
