import {
  createContext,
  useContext,
} from 'react'

/**
 * Receives runtime settings from the lightweight
 * scene wrapper outside the WebGL renderer.
 */
export const SceneRuntimeContext =
  createContext(null)

/**
 * Read optimization settings, if the scene is
 * mounted through the new rendering wrapper.
 */
export function useSceneRuntime() {
  return useContext(
    SceneRuntimeContext
  )
}