import { useState } from 'react'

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

import {
  safeTechnologyIconUrl,
} from '../../utils/technologyAdapter'

// ======================================
// BUILT-IN ICONS
// ======================================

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

  code: Code2,
}

function TechnologyIcon({
  name,
  iconUrl,
  className = '',
}) {

  const [
    failedUrl,
    setFailedUrl,
  ] = useState(null)

  const url =
    safeTechnologyIconUrl(iconUrl)

  // ====================================
  // CUSTOM REMOTE IMAGE
  // ====================================

  if (
    url
    && failedUrl !== url
  ) {
    return (
      <img
        src={url}
        alt=""
        aria-hidden="true"
        className={`${className} technology-remote-icon`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(url)}
      />
    )
  }

  // ====================================
  // C# TEXT ICON
  // ====================================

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

  // ====================================
  // BUILT-IN ICON FALLBACK
  // ====================================

  const Icon =
    Object.hasOwn(iconMap, name)
      ? iconMap[name]
      : Code2

  return (
    <Icon
      className={className}
      aria-hidden="true"
    />
  )
}

export default TechnologyIcon