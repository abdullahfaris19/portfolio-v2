import { useRef } from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { motionConfig } from '../../config/motion'

gsap.registerPlugin(ScrollTrigger)

export default function ScrollReveal({
  children,
  className = '',
  direction = 'up',
  distance = motionConfig.reveal.distance,
  duration = motionConfig.reveal.duration,
  delay = 0,
  once = true,
}) {
  const elementRef = useRef(null)

  useGSAP(
    () => {
      const element = elementRef.current

      if (!element) {
        return
      }

      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const initialPosition = {
            opacity: 0,
            x: 0,
            y: 0,
          }

          switch (direction) {
            case 'left':
              initialPosition.x = -distance
              break

            case 'right':
              initialPosition.x = distance
              break

            case 'down':
              initialPosition.y = -distance
              break

            case 'fade':
              break

            case 'up':
            default:
              initialPosition.y = distance
              break
          }

          gsap.fromTo(
            element,
            initialPosition,
            {
              opacity: 1,
              x: 0,
              y: 0,
              duration,
              delay,
              ease: motionConfig.ease.entrance,

              scrollTrigger: {
                trigger: element,
                start: motionConfig.reveal.start,
                once,

                toggleActions: once
                  ? 'play none none none'
                  : 'play none none reverse',
              },
            }
          )
        }
      )

      return () => media.revert()
    },
    {
      scope: elementRef,
      dependencies: [
        direction,
        distance,
        duration,
        delay,
        once,
      ],
      revertOnUpdate: true,
    }
  )

  return (
    <div
      ref={elementRef}
      className={`scroll-reveal ${className}`}
    >
      {children}
    </div>
  )
}