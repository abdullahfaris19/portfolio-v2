import { useRef } from 'react'
import { useLocation } from 'react-router-dom'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import { motionConfig } from '../../config/motion'

export default function PageTransition({
  children,
}) {
  const containerRef = useRef(null)

  const { pathname } = useLocation()

  useGSAP(
    () => {
      const element = containerRef.current

      if (!element) {
        return
      }

      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          gsap.fromTo(
            element,
            {
              opacity: 0,
              y: motionConfig.page.distance,
            },
            {
              opacity: 1,
              y: 0,
              duration: motionConfig.page.duration,
              ease: motionConfig.ease.entrance,
              clearProps: 'opacity,transform',
            }
          )
        }
      )

      return () => media.revert()
    },
    {
      scope: containerRef,
      dependencies: [pathname],
      revertOnUpdate: true,
    }
  )

  return (
    <div
      ref={containerRef}
      className="page-transition"
    >
      {children}
    </div>
  )
}