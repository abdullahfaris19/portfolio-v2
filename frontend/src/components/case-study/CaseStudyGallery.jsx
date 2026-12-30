
import { useState } from 'react'

import {
  Image,
  ImageOff,
  Maximize2,
} from 'lucide-react'

import ImageLightbox from './ImageLightbox'
import {
  resolveCaseStudyImage,
} from '../../utils/caseStudyAdapter'

function GalleryImage({ image }) {
  const [failed, setFailed] =
    useState(false)

  const src = resolveCaseStudyImage(
    image,
    import.meta.env.BASE_URL
  )

  if (failed || !src) {
    return (
      <div className="case-gallery-placeholder">

        <ImageOff
          size={30}
          aria-hidden="true"
        />

        <span>Screenshot unavailable</span>

      </div>
    )
  }

  return (
    <img
      src={src}

      alt={image.alt || image.title}

      width={image.width}
      height={image.height}

      loading="lazy"
      decoding="async"

      onError={() => setFailed(true)}
    />
  )
}

function CaseStudyGallery({ images = [] }) {
  const [activeIndex, setActiveIndex] =
    useState(null)

  return (
    <section
      id="gallery"
      tabIndex={-1}
      className="case-section"
      aria-labelledby="gallery-heading"
    >

      <div className="case-section-heading case-reveal">

        <p className="case-eyebrow">
          06 / Visual experience
        </p>

        <h2 id="gallery-heading">
          Project screenshots
        </h2>

        <p>
          Explore the application interface
          and its key screens.
        </p>

      </div>

      {images.length > 0 ? (

        <div className="case-gallery-grid">

          {images.map((image, index) => (

            <figure
              key={image.src}
              className="case-gallery-card case-reveal"
            >

              <button
                type="button"
                className="case-gallery-image-button"
                aria-label={`Enlarge ${image.title}`}
                onClick={() => setActiveIndex(index)}
              >

                <GalleryImage image={image} />

                <span className="case-gallery-expand">
                  <Maximize2
                    size={19}
                    aria-hidden="true"
                  />
                </span>

              </button>

              <figcaption>

                <span className="case-gallery-number">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <div>
                  <h3>{image.title}</h3>
                  <p>{image.caption}</p>
                </div>

              </figcaption>

            </figure>

          ))}

        </div>

      ) : (

        <div className="case-gallery-empty case-reveal">

          <div className="case-feature-icon">
            <Image size={30} aria-hidden="true" />
          </div>

          <h3>Screenshots coming soon</h3>

          <p>
            Project screenshots will be added
            as they become available for publication.
          </p>

        </div>

      )}

      {activeIndex !== null && images[activeIndex] && (

        <ImageLightbox
          images={images}
          activeIndex={activeIndex}
          onChange={setActiveIndex}
          onClose={() => setActiveIndex(null)}
        />

      )}

    </section>
  )
}

export default CaseStudyGallery
