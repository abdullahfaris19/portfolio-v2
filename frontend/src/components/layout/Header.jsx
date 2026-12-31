
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { ArrowUpRight, Menu } from 'lucide-react'
import { FaGithub } from 'react-icons/fa'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import OrbitLogo from '../ui/OrbitLogo'
import DesktopNavigation from './DesktopNavigation'
import MobileNavigation from './MobileNavigation'
import MenuToggle from './MenuToggle'

import useScrollState from '../../hooks/useScrollState'
import ThemeToggle from '../ui/ThemeToggle'

gsap.registerPlugin(useGSAP)

function Header() {
  const headerRef = useRef(null)
  const toggleRef = useRef(null)

  const location = useLocation()

  const [openLocation, setOpenLocation] = useState(null)

  const menuOpen = openLocation === location.key

  const isScrolled = useScrollState(24)

  const closeMenu = () => {
    setOpenLocation(null)
  }

  const toggleMenu = () => {
    setOpenLocation(
      menuOpen ? null : location.key
    )
  }

  // Header entrance animation
  useGSAP(
    () => {
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      if (reducedMotion) return

      gsap.fromTo(
        headerRef.current,
        {
          opacity: 0,
          y: -24,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
        }
      )
    },
    {
      scope: headerRef,
    }
  )

  // Close mobile menu with Escape
  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenLocation(null)

        toggleRef.current?.focus()
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    )

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }
  }, [menuOpen])

  // Close when clicking outside the header
  useEffect(() => {
    if (!menuOpen) return

    const handlePointerDown = (event) => {
      if (
        !headerRef.current?.contains(event.target)
      ) {
        setOpenLocation(null)
      }
    }

    document.addEventListener(
      'pointerdown',
      handlePointerDown
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handlePointerDown
      )
    }
  }, [menuOpen])

  // Close mobile menu when switching to desktop
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(min-width: 1024px)'
    )

    const handleResize = (event) => {
      if (event.matches) {
        setOpenLocation(null)
      }
    }

    mediaQuery.addEventListener(
      'change',
      handleResize
    )

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleResize
      )
    }
  }, [])

  return (
    <header
      ref={headerRef}
      className={`portfolio-header ${
        isScrolled ? 'is-scrolled' : ''
      }`}
    >

      <div className="header-container">

        <div className="header-shell">

          {/* Brand */}
<span className="af-brand-identity">
  <OrbitLogo />

  <span className="af-brand-text">
    <span className="af-brand-name">
      Abdullah <span>Faris</span>
    </span>

    <span className="af-brand-role">
      FULL-STACK DEVELOPER
    </span>
  </span>
</span>
          {/* Desktop navigation */}
          <DesktopNavigation />

          {/* Desktop actions */}
          <div className="header-desktop-actions">
            <ThemeToggle />

            <a
              href="https://github.com/abdullahfaris19"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="header-social-button"
            >

              <FaGithub
                size={21}
                aria-hidden="true"
              />

            </a>

            <Link
              to="/about#contact"
              className="header-contact-button"
            >

              Let's Talk

              <ArrowUpRight
                size={17}
                aria-hidden="true"
              />

            </Link>

          </div>

          {/* Mobile menu toggle */}
          <div className="header-mobile-actions">

  <ThemeToggle />

  <MenuToggle
    ref={toggleRef}
    isOpen={menuOpen}
    onClick={toggleMenu}
  />

</div>

        </div>

        {/* Animated mobile navigation */}
        <MobileNavigation
          isOpen={menuOpen}
          onClose={closeMenu}
        />

      </div>

    </header>
  )
}

export default Header
