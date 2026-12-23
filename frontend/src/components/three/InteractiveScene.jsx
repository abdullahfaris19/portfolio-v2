
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react'

import useTheme from '../../hooks/useTheme'

import TechCube from '../home/TechCube'
import SceneErrorBoundary from './SceneErrorBoundary'

const TechnologyScene = lazy(
  () => import('./TechnologyScene')
)

function supportsWebGL() {
  try {
    const canvas =
      document.createElement('canvas')

    const context =
      canvas.getContext('webgl2')

    if (!context) return false

    context
      .getExtension('WEBGL_lose_context')
      ?.loseContext()

    return true
  } catch {
    return false
  }
}

function InteractiveScene({
  paused,
  reducedMotion,
}) {
  const containerRef = useRef(null)

  const { isDark } = useTheme()

  const [supported] = useState(
    supportsWebGL
  )

  const [isVisible, setIsVisible] =
    useState(true)

  const [pageVisible, setPageVisible] =
    useState(() => !document.hidden)

  useEffect(() => {
    const container = containerRef.current

    if (
      !container ||
      !('IntersectionObserver' in window)
    ) {
      return
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          setIsVisible(
            entry.isIntersecting
          )
        },
        {
          threshold: 0,
        }
      )

    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleVisibility = () => {
      setPageVisible(!document.hidden)
    }

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    )

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      )
    }
  }, [])

  const scenePaused =
    paused ||
    !isVisible ||
    !pageVisible

  const fallback = (
    <div className="three-scene-fallback">
      <TechCube />
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={`interactive-three-scene ${
        scenePaused ? 'scene-is-paused' : ''
      }`}
      aria-hidden="true"
    >

      {supported ? (

        <SceneErrorBoundary
          fallback={fallback}
        >

          <Suspense fallback={fallback}>

            <TechnologyScene
              paused={scenePaused}
              reducedMotion={reducedMotion}
              isDark={isDark}
            />

          </Suspense>

        </SceneErrorBoundary>

      ) : (

        fallback

      )}

    </div>
  )
}

export default InteractiveScene
