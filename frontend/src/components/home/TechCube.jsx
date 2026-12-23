
import {
  FaReact,
  FaJsSquare,
  FaNodeJs,
  FaGitAlt,
} from 'react-icons/fa'

import {
  Database,
  Code2,
} from 'lucide-react'

const faces = [
  {
    position: 'front',
    name: 'React',
    Icon: FaReact,
  },
  {
    position: 'back',
    name: 'JavaScript',
    Icon: FaJsSquare,
  },
  {
    position: 'right',
    name: 'Node.js',
    Icon: FaNodeJs,
  },
  {
    position: 'left',
    name: 'Database',
    Icon: Database,
  },
  {
    position: 'top',
    name: 'Programming',
    Icon: Code2,
  },
  {
    position: 'bottom',
    name: 'Git',
    Icon: FaGitAlt,
  },
]

function TechCube() {
  return (
    <div
      className="cube-float"
      aria-hidden="true"
    >

      <div className="tech-cube">

        {faces.map(({ position, name, Icon }) => (

          <div
            key={position}
            className={`cube-face cube-face-${position}`}
          >

            <Icon className="cube-face-icon" />

            <span className="cube-face-label">
              {name}
            </span>

          </div>

        ))}

      </div>

    </div>
  )
}

export default TechCube
