
import { useRef } from 'react'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

import ProjectCard from './ProjectCard'
import ProjectsEmptyState from './ProjectsEmptyState'

gsap.registerPlugin(useGSAP)

function ProjectGallery({
  projects,
  totalCount,
  view,
  onReset,
  offset = 0,
})  {
  const galleryRef = useRef(null)

  const animationKey = projects
    .map((project) => project.id)
    .join('|')

  useGSAP(
    () => {
      const media = gsap.matchMedia()

      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const cards =
            galleryRef.current.querySelectorAll(
              '.project-card'
            )

          if (cards.length > 0) {
            gsap.fromTo(
              cards,
              {
                y: 24,
                opacity: 0,
                scale: 0.985,
              },
              {
                y: 0,
                opacity: 1,
                scale: 1,

                duration: 0.5,
                stagger: 0.075,

                ease: 'power3.out',

                overwrite: 'auto',

                clearProps:
                  'transform,opacity',
              }
            )
          } else {
            const emptyState =
              galleryRef.current.querySelector(
                '.projects-empty-state'
              )

            if (emptyState) {
              gsap.fromTo(
                emptyState,
                {
                  y: 16,
                  opacity: 0,
                },
                {
                  y: 0,
                  opacity: 1,

                  duration: 0.4,

                  ease: 'power2.out',

                  clearProps:
                    'transform,opacity',
                }
              )
            }
          }
        }
      )

      return () => media.revert()
    },
    {
      scope: galleryRef,

      dependencies: [
        animationKey,
        view,
      ],

      revertOnUpdate: true,
    }
  )

  return (
    <section
      ref={galleryRef}
      className="projects-gallery-section"
      aria-label="Project gallery"
    >

      {projects.length > 0 ? (

        <div
          className={`projects-gallery projects-gallery-${view}`}
        >

          {projects.map((project, index) => (

            <ProjectCard
              key={project.id}
              project={project}
              index={offset + index}
            />

          ))}

        </div>

      ) : (

        <ProjectsEmptyState
          totalCount={totalCount}
          onReset={onReset}
        />

      )}

    </section>
  )
}

export default ProjectGallery
