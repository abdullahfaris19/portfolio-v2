
import { useState } from 'react'

import {
  Fingerprint,
  MapPin,
  Code2,
} from 'lucide-react'

import { profile } from '../../data/profile'

function ProfileCard() {
  const [imageFailed, setImageFailed] = useState(false)

  const imageUrl =
    `${import.meta.env.BASE_URL}${profile.image}`

  return (
    <article className="about-profile-card">

      <div className="about-profile-top">

        <span>Developer Profile</span>

        <Fingerprint
          size={22}
          aria-hidden="true"
        />

      </div>

      <div className="about-profile-visual">

        <div
          className="about-profile-orbit"
          aria-hidden="true"
        />

        <div
          className="about-profile-orbit orbit-inner"
          aria-hidden="true"
        />

        <div className="about-profile-image">

          {!imageFailed && profile.image ? (

            <img
              src={imageUrl}
              alt={profile.imageAlt}
              width="320"
              height="320"
              decoding="async"
              onError={() => setImageFailed(true)}
            />

          ) : (

            <span
              className="about-profile-initials"
              aria-label={profile.name}
            >
              {profile.initials}
            </span>

          )}

        </div>

        <div
          className="about-profile-floating-icon"
          aria-hidden="true"
        >
          <Code2 size={24} />
        </div>

      </div>

      <div className="about-profile-name">

        <h2>{profile.name}</h2>

        <p>{profile.title}</p>

      </div>

      <div className="about-profile-details">

        <div>
          <MapPin size={17} aria-hidden="true" />
          <span>{profile.location}</span>
        </div>

        <div>
          <span
            className="status-dot"
            aria-hidden="true"
          />

          <span>{profile.availability}</span>
        </div>

      </div>

    </article>
  )
}

export default ProfileCard
