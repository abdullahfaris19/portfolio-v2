
import { useRef } from 'react'
import { NavLink, Link } from 'react-router-dom'

import { ArrowUpRight } from 'lucide-react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import { profile } from '../../config/profile'

gsap.registerPlugin(useGSAP)

const navigation = [
  {
    number: '01',
    label: 'Home',
    path: '/',
  },
  {
    number: '02',
    label: 'Projects',
    path: '/projects',
  },
  {
    number: '03',
    label: 'About',
    path: '/about',
  },
]

function MobileNavigation({ isOpen, onClose }) {
  const panelRef = useRef(null)

  useGSAP(
    () => {
      const panel = panelRef.current

      if (!panel) return

      const items =
        panel.querySelectorAll('.mobile-menu-item')

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      if (reducedMotion) {
        gsap.set(panel, {
          autoAlpha: isOpen ? 1 : 0,
          y: 0,
        })

        gsap.set(items, {
          opacity: 1,
          y: 0,
        })

        return
      }

      if (isOpen) {
        const timeline = gsap.timeline()

        timeline.fromTo(
          panel,
          {
            autoAlpha: 0,
            y: -12,
          },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.35,
            ease: 'power3.out',
          }
        )

        timeline.fromTo(
          items,
          {
            opacity: 0,
            y: 18,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.07,
            ease: 'power3.out',
          },
          '-=0.15'
        )
      } else {
        gsap.to(panel, {
          autoAlpha: 0,
          y: -10,
          duration: 0.22,
          ease: 'power2.in',
          overwrite: 'auto',
        })
      }
    },
    {
      scope: panelRef,
      dependencies: [isOpen],
      revertOnUpdate: true,
    }
  )

  return (
    <nav
      ref={panelRef}
      id="mobile-navigation"
      aria-label="Mobile navigation"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`mobile-navigation ${
        isOpen ? 'is-open' : ''
      }`}
    >

      <p className="mobile-menu-item mb-5 font-mono text-xs tracking-widest text-subtle">
        NAVIGATION
      </p>

      <div className="flex flex-col gap-2">

        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `mobile-menu-item mobile-nav-link ${
                isActive ? 'is-active' : ''
              }`
            }
          >

            <span className="font-mono text-xs text-brand">
              {item.number}
            </span>

            <span className="flex-1 font-display text-3xl font-semibold">
              {item.label}
            </span>

            <ArrowUpRight
              size={22}
              aria-hidden="true"
            />

          </NavLink>
        ))}

      </div>

      <div className="mobile-menu-item mt-7 border-t border-[var(--color-border)] pt-6">

        <p className="mb-4 font-mono text-xs text-subtle">
          CONNECT WITH ME
        </p>

        <div className="flex flex-wrap gap-3">

          <a
            href={profile.socials.github.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="header-social-button"
            aria-label="GitHub profile"
          >
            <FaGithub size={21} aria-hidden="true" />
          </a>

          <a
            href={profile.socials.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="header-social-button"
            aria-label="LinkedIn profile"
          >
            <FaLinkedin size={21} aria-hidden="true" />
          </a>

        </div>

      </div>

      <Link
        to="/about#contact"
        onClick={onClose}
        className="mobile-menu-item header-contact-button mt-7 w-full justify-center"
      >

        Let's Talk

        <ArrowUpRight size={18} aria-hidden="true" />

      </Link>

    </nav>
  )
}

export default MobileNavigation
