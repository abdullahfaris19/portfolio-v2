
export const profile = {
  name: 'Abdullah Faris',

  initials: 'AF',

  title: 'Software Developer',

  headline:
    'Aspiring Software Engineer & Creative Developer',

  location: 'Sri Lanka',

  email: 'abdullahfaris4838@gmail.com',

  availability: 'Open to opportunities',

  resume: {
    enabled: true,

    title: 'Curriculum Vitae',

    description:
      'Explore my education, technical skills, projects and professional development experience.',

    path: 'documents/abdullah-faris-cv.pdf',

    filename: 'Abdullah-Faris-CV.pdf',

    format: 'PDF',

    language: 'English',

    // Add the actual date when your CV is updated.
    updatedAt: null,
  },

  socials: {
    github: {
      id: 'github',

      name: 'GitHub',

      username: '@abdullahfaris19',

      url: 'https://github.com/abdullahfaris19',

      description:
        'Explore my repositories, coding projects and development journey.',

      enabled: true,
    },

    linkedin: {
      id: 'linkedin',

      name: 'LinkedIn',

      username: 'Abdullah Faris',

      url:
        'https://www.linkedin.com/in/abdullah-faris-ab3553338',

      description:
        'Connect with me professionally and follow my career development.',

      enabled: true,
    },

    email: {
      id: 'email',

      name: 'Email',

      description:
        'Contact me regarding internships, collaborations and freelance opportunities.',

      enabled: true,
    },

    fiverr: {
      id: 'fiverr',

      name: 'Fiverr',

      username: 'farisfrontend',

      // Add your verified public profile URL later.
      url: null,

      description:
        'Explore my frontend development and website design services.',

      enabled: false,
    },
  },
}

export function isSafeExternalUrl(value) {
  if (typeof value !== 'string') {
    return false
  }

  try {
    const url = new URL(value)

    return url.protocol === 'https:' ||
      url.protocol === 'http:'
  } catch {
    return false
  }
}

export function getSocialLinks() {
  return Object.values(profile.socials)
    .filter((social) => {
      if (!social.enabled) return false

      if (social.id === 'email') {
        return Boolean(profile.email)
      }

      return isSafeExternalUrl(social.url)
    })
    .map((social) => {
      if (social.id === 'email') {
        return {
          ...social,
          username: profile.email,
          url: `mailto:${profile.email}`,
        }
      }

      return social
    })
}

export function getResumeUrl() {
  if (
    !profile.resume.enabled ||
    !profile.resume.path
  ) {
    return null
  }

  return `${import.meta.env.BASE_URL}${profile.resume.path}`
}

export function formatProfileDate(value) {
  if (!value) return null

  const date = new Date(`${value}T00:00:00Z`)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}


