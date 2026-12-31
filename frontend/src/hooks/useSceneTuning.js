import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  getSceneProfile,
  createQualityState,
  adaptSceneQuality,
} from '../utils/scenePerformance.js'

/**
 * Read device and connection information.
 *
 * Unsupported browser APIs are treated as optional.
 */
function readDeviceMetrics() {

  const connection =
    window.navigator.connection

  return {
    viewportWidth: window.innerWidth,

    devicePixelRatio:
      window.devicePixelRatio || 1,

    deviceMemory:
      window.navigator.deviceMemory,

    hardwareConcurrency:
      window.navigator.hardwareConcurrency,

    saveData:
      connection?.saveData || false,

    effectiveType:
      connection?.effectiveType,
  }
}

/**
 * Maintain the responsive quality profile.
 */
export function useSceneProfile(
  reducedMotion = false
) {

  const [metrics, setMetrics] =
    useState(readDeviceMetrics)

  useEffect(() => {

    const connection =
      window.navigator.connection

    function updateMetrics() {
      setMetrics(
        readDeviceMetrics()
      )
    }

    window.addEventListener(
      'resize',
      updateMetrics,
      { passive: true }
    )

    connection?.addEventListener?.(
      'change',
      updateMetrics
    )

    return () => {

      window.removeEventListener(
        'resize',
        updateMetrics
      )

      connection?.removeEventListener?.(
        'change',
        updateMetrics
      )
    }

  }, [])

  return useMemo(
    () =>
      getSceneProfile({
        ...metrics,
        reducedMotion,
      }),
    [metrics, reducedMotion]
  )
}

/**
 * Admit the Three.js scene only after the first paint
 * and when the existing visibility checks allow it.
 */
export function useSceneAdmission({
  eligible,
  automatic,
  delayMs = 450,
}) {

  const [admitted, setAdmitted] =
    useState(false)

  const [requested, setRequested] =
    useState(false)

  const requestScene = useCallback(() => {
    setRequested(true)
  }, [])

  useEffect(() => {

    if (
      admitted ||
      !eligible ||
      (!automatic && !requested)
    ) {
      return
    }

    let cancelled = false
    let idleId = null

    function admitScene() {

      if (!cancelled) {
        setAdmitted(true)
      }
    }

    const timerId =
      window.setTimeout(() => {

        if (requested) {
          admitScene()
          return
        }

        if (
          typeof window.requestIdleCallback ===
          'function'
        ) {

          idleId =
            window.requestIdleCallback(
              admitScene,
              { timeout: 1000 }
            )

        } else {

          admitScene()
        }

      }, requested ? 0 : delayMs)

    return () => {

      cancelled = true

      window.clearTimeout(timerId)

      if (
        idleId !== null &&
        typeof window.cancelIdleCallback ===
        'function'
      ) {

        window.cancelIdleCallback(
          idleId
        )
      }
    }

  }, [
    admitted,
    eligible,
    automatic,
    requested,
    delayMs,
  ])

  return {
    admitted,
    requested,
    requestScene,
  }
}

/**
 * Track adaptive resolution without updating React
 * state on every rendered frame.
 */
export function useAdaptiveSceneQuality(
  profile
) {

  const [dpr, setDpr] = useState(
    () => profile.initialDpr
  )

  const qualityRef = useRef(
    createQualityState(profile)
  )

  const profileRef = useRef(profile)

  const onSample = useCallback(
    (fps) => {

      if (
        profileRef.current !== profile
      ) {

        qualityRef.current = {
          dpr: Math.min(
            qualityRef.current.dpr,
            profile.maxDpr
          ),
          lowSamples: 0,
          highSamples: 0,
        }

        profileRef.current = profile
      }

      const next =
        adaptSceneQuality(
          qualityRef.current,
          fps,
          profile
        )

      qualityRef.current = next

      setDpr(previous => {

        if (previous === next.dpr) {
          return previous
        }

        return next.dpr
      })

    },
    [profile]
  )

  return {
    dpr: Math.max(
      profile.minDpr,
      Math.min(
        dpr,
        profile.maxDpr
      )
    ),

    onSample,
  }
}