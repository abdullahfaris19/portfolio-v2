import { useEffect } from 'react'

import gsap from 'gsap'

import { useGSAP } from '@gsap/react'

import {
  ScrollTrigger,
} from 'gsap/ScrollTrigger'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger
)

function useEducationReveal(

  scopeRef,

  items,

  animateTimeline = false,

  state = 'ready'

) {

  const animationKey =
    items
      .map((item) => item.id)
      .join('|')

  // ====================================
  // GSAP SCROLL REVEAL
  // ====================================

  useGSAP(() => {

    const section =
      scopeRef.current

    if (!section) return

    const media =
      gsap.matchMedia()

    media.add(

      '(prefers-reduced-motion: no-preference)',

      () => {

        const elements =
          section.querySelectorAll(
            '.education-content-reveal'
          )

        elements.forEach((element) => {

          gsap.fromTo(

            element,

            {
              y: 30,

              opacity: 0,
            },

            {
              y: 0,

              opacity: 1,

              duration: 0.65,

              ease: 'power3.out',

              clearProps: 'transform,opacity',

              scrollTrigger: {

                trigger: element,

                start: 'top 92%',

                once: true,
              },
            }
          )
        })

        // Education timeline progress

        if (animateTimeline) {

          const timeline =
            section.querySelector(
              '.about-education-timeline'
            )

          const fill =
            section.querySelector(
              '.about-timeline-fill'
            )

          if (timeline && fill) {

            gsap.fromTo(

              fill,

              {
                scaleY: 0,
              },

              {
                scaleY: 1,

                ease: 'none',

                scrollTrigger: {

                  trigger: timeline,

                  start: 'top 75%',

                  end: 'bottom 65%',

                  scrub: 0.6,

                  invalidateOnRefresh: true,
                },
              }
            )
          }
        }

        ScrollTrigger.refresh()
      }
    )

    return () => media.revert()

  }, {

    scope: scopeRef,

    dependencies: [

      animationKey,

      animateTimeline,

      state,
    ],

    revertOnUpdate: true,
  })

  // Refresh scroll positions when the
  // API content or feedback panel changes.

  useEffect(() => {

    ScrollTrigger.refresh()

  }, [items, state])
}

export default useEducationReveal