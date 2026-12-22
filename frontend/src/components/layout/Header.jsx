
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { FaGithub } from 'react-icons/fa'

const navigation = [
  { label: 'Home', path: '/' },
  { label: 'Projects', path: '/projects' },
  { label: 'About & Contact', path: '/about' },
]

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  const navClass = ({ isActive }) =>
    `rounded-lg px-4 py-2 text-sm font-medium
    transition-colors ${
      isActive
        ? 'bg-[var(--color-glow)] text-brand'
        : 'text-subtle hover:text-brand'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-glass)] backdrop-blur-xl">

      <div className="site-container flex h-20 items-center justify-between">

        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="font-display text-xl font-bold tracking-tight"
        >
          FARIS<span className="text-brand">.DEV</span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-2 md:flex"
        >
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={navClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* GitHub link */}
        <a
          href="https://github.com/abdullahfaris19"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-2 text-sm text-subtle transition-colors hover:text-brand md:flex"
        >
          <FaGithub size={20} aria-hidden="true" />
          GitHub
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="rounded-lg border border-[var(--color-border)] p-2 md:hidden"
        >
          {menuOpen ? (
            <X size={24} aria-hidden="true" />
          ) : (
            <Menu size={24} aria-hidden="true" />
          )}
        </button>

      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="site-container flex flex-col gap-2 pb-5 md:hidden"
        >
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={navClass}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}

          <a
            href="https://github.com/abdullahfaris19"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-3 text-sm text-subtle"
          >
            <FaGithub size={18} aria-hidden="true" />
            GitHub
          </a>
        </nav>
      )}

    </header>
  )
}

export default Header
