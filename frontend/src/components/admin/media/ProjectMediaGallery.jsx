import { useState } from 'react'

import {
  Image,
  Images,
  ExternalLink,
} from 'lucide-react'

import {
  getSafeMediaUrl,
} from '../../../utils/projectMedia'

function MediaImageCard({
  image,
  label,
}) {
  const [failed, setFailed] = useState(false)

  const safeUrl = getSafeMediaUrl(image?.url)

  return (
    <article className="media-image-card">

      <div className="media-image-frame">

        {safeUrl && !failed ? (
          <img
            src={safeUrl}
            alt={image.alt || label}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="media-image-fallback">

            <Image
              size={35}
              aria-hidden="true"
            />

            <span>Image unavailable</span>

          </div>
        )}

      </div>

      <div className="media-image-details">

        <strong>{label}</strong>

        {image.alt && (
          <p>{image.alt}</p>
        )}

        <div className="media-image-metadata">

          <span>
            {image.width && image.height
              ? `${image.width} × ${image.height}`
              : 'Dimensions unavailable'}
          </span>

          {image.format && (
            <span className="media-format">
              {image.format.toUpperCase()}
            </span>
          )}

        </div>

        {safeUrl && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cms-link"
          >
            View image

            <ExternalLink
              size={14}
              aria-hidden="true"
            />
          </a>
        )}

      </div>

    </article>
  )
}

export default function ProjectMediaGallery({
  media,
}) {
  const gallery = media.gallery

  const maxGalleryImages =
    media.limits?.maxGalleryImages ?? 20

  return (
    <div className="media-library">

      <section className="cms-panel">

        <div className="cms-panel-heading">

          <div>

            <h2>Cover image</h2>

            <p>
              The primary image associated with this project.
            </p>

          </div>

          <Image
            size={22}
            aria-hidden="true"
          />

        </div>

        {media.coverImage ? (
          <div className="media-cover-wrapper">

            <MediaImageCard
              key={media.coverImage.url}
              image={media.coverImage}
              label="Project cover"
            />

          </div>
        ) : (
          <div className="media-empty">

            <Image
              size={34}
              aria-hidden="true"
            />

            <h3>No cover image</h3>

            <p>
              Use the uploader to add a cover image.
            </p>

          </div>
        )}

      </section>

      <section className="cms-panel">

        <div className="cms-panel-heading">

          <div>

            <h2>Project gallery</h2>

            <p>
              Screenshots and project showcase images.
            </p>

          </div>

          <span className="media-count">

            {gallery.length}/{maxGalleryImages}

          </span>

        </div>

        {gallery.length > 0 ? (
          <div className="media-image-grid">

            {gallery.map((image, index) => (
              <MediaImageCard
                key={`${image.publicId || image.url}-${index}`}
                image={image}
                label={`Gallery image ${index + 1}`}
              />
            ))}

          </div>
        ) : (
          <div className="media-empty">

            <Images
              size={38}
              aria-hidden="true"
            />

            <h3>No gallery images</h3>

            <p>
              Upload screenshots to showcase your work.
            </p>

          </div>
        )}

      </section>

    </div>
  )
}