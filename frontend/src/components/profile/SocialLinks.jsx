
import {
  getSocialLinks,
} from '../../config/profile'

import SocialLinkCard from './SocialLinkCard'

function SocialLinks() {
  const socialLinks = getSocialLinks()

  if (socialLinks.length === 0) {
    return null
  }

  return (
    <div className="profile-social-section">

      <div className="profile-social-heading about-reveal">

        <span className="profile-small-label">
          Professional network
        </span>

        <h3>Find me online.</h3>

        <p>
          Explore my work, follow my development
          journey and connect with me.
        </p>

      </div>

      <div className="profile-social-grid">

        {socialLinks.map((social) => (

          <SocialLinkCard
            key={social.id}
            social={social}
          />

        ))}

      </div>

    </div>
  )
}

export default SocialLinks
