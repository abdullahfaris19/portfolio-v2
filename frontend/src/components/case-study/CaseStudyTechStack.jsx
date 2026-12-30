
import {
  Code2,
  Zap,
  Image,
  Server,
} from 'lucide-react'

import TechnologyIcon from '../technology/TechnologyIcon'

const iconNames = {
  React: 'react',
  JavaScript: 'javascript',
  HTML: 'html',
  CSS: 'css',
  'Tailwind CSS': 'tailwind',
  GSAP: 'gsap',
  'Node.js': 'node',
  Express: 'express',
  MongoDB: 'mongodb',
  MySQL: 'mysql',
  PHP: 'php',
}

const customIcons = {
  Vite: Zap,
  WebP: Image,
  XAMPP: Server,
  'React Router': Code2,
}

function StackIcon({ name }) {
  const iconName = Object.hasOwn(
    iconNames,
    name
  )
    ? iconNames[name]
    : null

  if (iconName) {
    return (
      <TechnologyIcon
        name={iconName}
        className="case-stack-icon-svg"
      />
    )
  }

  const Icon = Object.hasOwn(
    customIcons,
    name
  )
    ? customIcons[name]
    : Code2

  return (
    <Icon
      className="case-stack-icon-svg"
      aria-hidden="true"
    />
  )
}

function CaseStudyTechStack({ stack }) {
  return (
    <section
      id="technology"
      tabIndex={-1}
      className="case-section"
      aria-labelledby="technology-heading"
    >

      <div className="case-section-heading case-reveal">

        <p className="case-eyebrow">
          07 / Development tools
        </p>

        <h2 id="technology-heading">
          Technology stack
        </h2>

        <p>
          Technologies used or selected for
          the project and their responsibilities.
        </p>

      </div>

      <div className="case-stack-grid">

        {stack.map((technology) => (

          <article
            key={technology.name}
            className="case-stack-card case-reveal"
          >

            <div className="case-stack-icon">
              <StackIcon name={technology.name} />
            </div>

            <div className="case-stack-content">

              <h3>{technology.name}</h3>

              <p>{technology.purpose}</p>

              <span
                className={
                  `case-status ${technology.status.toLowerCase()}`
                }
              >
                {technology.status}
              </span>

            </div>

          </article>

        ))}

      </div>

    </section>
  )
}

export default CaseStudyTechStack
