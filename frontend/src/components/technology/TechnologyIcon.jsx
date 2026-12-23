
import {
  FaReact,
  FaJsSquare,
  FaHtml5,
  FaCss3Alt,
  FaNodeJs,
  FaPhp,
  FaJava,
  FaPython,
  FaGitAlt,
  FaGithub,
} from 'react-icons/fa'

import {
  SiTailwindcss,
  SiThreedotjs,
  SiExpress,
  SiMongodb,
  SiMysql,
} from 'react-icons/si'

import {
  Code2,
  Zap,
  Terminal,
} from 'lucide-react'

const iconMap = {
  react: FaReact,
  javascript: FaJsSquare,
  html: FaHtml5,
  css: FaCss3Alt,
  tailwind: SiTailwindcss,
  gsap: Zap,
  three: SiThreedotjs,
  node: FaNodeJs,
  express: SiExpress,
  php: FaPhp,
  mongodb: SiMongodb,
  mysql: SiMysql,
  java: FaJava,
  python: FaPython,
  git: FaGitAlt,
  github: FaGithub,
  vscode: Terminal,
}

function TechnologyIcon({
  name,
  className = '',
}) {
  if (name === 'csharp') {
    return (
      <span
        className={`technology-text-icon ${className}`}
        aria-hidden="true"
      >
        C#
      </span>
    )
  }

  const Icon = iconMap[name] || Code2

  return (
    <Icon
      className={className}
      aria-hidden="true"
    />
  )
}

export default TechnologyIcon
