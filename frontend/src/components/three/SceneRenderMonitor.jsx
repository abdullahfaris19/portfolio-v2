import {
  useEffect,
  useRef,
} from 'react'

import {
  useFrame,
  useThree,
} from '@react-three/fiber'

import {
  calculateFps,
} from '../../utils/scenePerformance.js'

const SAMPLE_INTERVAL = 2000

/**
 * Runs inside the existing React Three Fiber Canvas.
 *
 * Measures rendering performance and detects
 * WebGL context loss.
 */
export default function SceneRenderMonitor({
  enabled = true,
  onSample,
  onContextLost,
}) {

  const framesRef = useRef(0)

  const gl = useThree(
    state => state.gl
  )

  const frameloop = useThree(
    state => state.frameloop
  )

  /**
   * Count frames without causing React rerenders.
   */
  useFrame(() => {

    if (enabled) {

      framesRef.current += 1
    }

  })

  /**
   * Measure sustained frame rates only when using
   * continuous rendering.
   *
   * Demand-based rendering must not be interpreted
   * as a low frame rate.
   */
  useEffect(() => {

    if (
      !enabled ||
      frameloop !== 'always' ||
      typeof onSample !== 'function'
    ) {
      return
    }

    framesRef.current = 0

    let startTime = performance.now()

    const intervalId =
      window.setInterval(() => {

        const now = performance.now()

        const elapsed =
          now - startTime

        const frames =
          framesRef.current

        framesRef.current = 0

        startTime = now

        if (
          document.visibilityState !== 'visible'
        ) {
          return
        }

        // Ignore delayed samples caused by browser
        // suspension or system sleep.
        if (elapsed > 5000) {
          return
        }

        const fps =
          calculateFps(
            frames,
            elapsed
          )

        if (
          fps !== null &&
          fps > 0
        ) {
          onSample(fps)
        }

      }, SAMPLE_INTERVAL)

    return () => {

      window.clearInterval(
        intervalId
      )

      framesRef.current = 0
    }

  }, [
    enabled,
    frameloop,
    onSample,
  ])

  /**
   * Handle GPU/WebGL failures during the session.
   */
  useEffect(() => {

    const canvas =
      gl.domElement

    function handleContextLost(event) {

      event.preventDefault()

      onContextLost?.()
    }

    canvas.addEventListener(
      'webglcontextlost',
      handleContextLost
    )

    return () => {

      canvas.removeEventListener(
        'webglcontextlost',
        handleContextLost
      )
    }

  }, [
    gl,
    onContextLost,
  ])

  return null
}