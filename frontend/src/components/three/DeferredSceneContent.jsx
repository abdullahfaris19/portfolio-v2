import {
  Suspense,
  useCallback,
  useMemo,
  useState,
} from 'react'

import {
  SceneRuntimeContext,
} from './SceneRuntimeContext.js'

import {
  useSceneProfile,
  useSceneAdmission,
  useAdaptiveSceneQuality,
} from '../../hooks/useSceneTuning.js'

import '../../styles/scene-performance.css'

/**
 * Wraps an existing lazy-loaded scene.
 *
 * The fallback should be your original CSS
 * technology cube, not a redesigned scene.
 */
export default function DeferredSceneContent({
  children,
  fallback,
  supported = true,
  inView = true,
  tabVisible = true,
  reducedMotion = false,
}) {

  const [sceneFailed, setSceneFailed] =
    useState(false)

  const profile =
    useSceneProfile(
      reducedMotion
    )

  const {
    dpr,
    onSample,
  } = useAdaptiveSceneQuality(
    profile
  )

  const eligible =
    supported &&
    inView &&
    tabVisible &&
    !sceneFailed

  const {
    admitted,
    requested,
    requestScene,
  } = useSceneAdmission({
    eligible,
    automatic: profile.autoLoad,
  })

  const onContextLost =
    useCallback(() => {

      // Return to the existing lightweight fallback.
      // Do not repeatedly recreate failed WebGL contexts.
      setSceneFailed(true)

    }, [])

  const runtime = useMemo(
    () => ({
      dpr,
      onSample,
      onContextLost,

      active:
        inView &&
        tabVisible &&
        supported &&
        !sceneFailed,

      reducedMotion,

      profile,
    }),
    [
      dpr,
      onSample,
      onContextLost,
      inView,
      tabVisible,
      supported,
      sceneFailed,
      reducedMotion,
      profile,
    ]
  )

  const showScene =
    supported &&
    admitted &&
    !sceneFailed

  const showEnableButton =
    supported &&
    !sceneFailed &&
    !admitted &&
    !requested &&
    !profile.autoLoad

  return (
    <SceneRuntimeContext.Provider
      value={runtime}
    >
      <div className="scene-runtime-layer">

        {showScene ? (

          <Suspense fallback={fallback}>
            {children}
          </Suspense>

        ) : (

          fallback

        )}

        {showEnableButton && (

          <div className="scene-runtime-controls">

            <button
              type="button"
              className="scene-enable-button"
              onClick={requestScene}
            >
              Enable interactive 3D
            </button>

          </div>

        )}

        {sceneFailed && (

          <span
            className="scene-status sr-only"
            role="status"
          >
            Interactive 3D is unavailable.
            Showing the lightweight scene.
          </span>

        )}

      </div>
    </SceneRuntimeContext.Provider>
  )
}