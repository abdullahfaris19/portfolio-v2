
import { useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

const navigation = [
  {
    label: 'Home',
    path: '/',
  },
  {
    label: 'Projects',
    path: '/projects',
  },
  {
    label: 'About',
    path: '/about',
  },
]

function DesktopNavigation() {
  const navigationRef = useRef(null)
  const indicatorRef = useRef(null)

  const { pathname } = useLocation()

  useGSAP(
    () => {
      const navigationElement = navigationRef.current
      const indicator = indicatorRef.current

      if (!navigationElement || !indicator) return

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      const updateIndicator = (animate = true) => {
        const activeLink =
          navigationElement.querySelector(
            '[aria-current="page"]'
          )

        if (
          !activeLink ||
          navigationElement.offsetWidth === 0
        ) {
          gsap.set(indicator, { opacity: 0 })
          return
        }

        const navRect =
          navigationElement.getBoundingClientRect()

        const linkRect =
          activeLink.getBoundingClientRect()

        const properties = {
          x: linkRect.left - navRect.left,
          y: linkRect.top - navRect.top,
          width: linkRect.width,
          height: linkRect.height,
          opacity: 1,
          overwrite: 'auto',
        }

        if (animate && !reducedMotion) {
          gsap.to(indicator, {
            ...properties,
            duration: 0.4,
            ease: 'power3.out',
          })
        } else {
          gsap.set(indicator, properties)
        }
      }

      updateIndicator()

      const handleResize = () => {
        updateIndicator(false)
      }

      const observer = new ResizeObserver(handleResize)

      observer.observe(navigationElement)

      window.addEventListener('resize', handleResize)

      return () => {
        observer.disconnect()

        window.removeEventListener(
          'resize',
          handleResize
        )

        gsap.killTweensOf(indicator)
      }
    },
    {
      scope: navigationRef,
      dependencies: [pathname],
    }
  )

  return (
    <nav
      ref={navigationRef}
      aria-label="Main navigation"
      className="desktop-navigation"
    >

      <span
        ref={indicatorRef}
        className="navigation-indicator"
        aria-hidden="true"
      />

      {navigation.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `desktop-nav-link ${
              isActive ? 'is-active' : ''
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}

    </nav>
  )
}

export default DesktopNavigation
