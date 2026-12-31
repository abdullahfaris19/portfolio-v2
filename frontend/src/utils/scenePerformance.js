/**
 * Portfolio V2.0
 * Adaptive Three.js rendering policy.
 */

const QUALITY_STEP = 0.25

const LOW_FPS = 38
const HIGH_FPS = 55

const LOW_SAMPLE_LIMIT = 2
const HIGH_SAMPLE_LIMIT = 4

function positiveNumber(value, fallback) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0
  )
    ? value
    : fallback
}

function clamp(value, min, max) {
  return Math.min(
    max,
    Math.max(min, value)
  )
}

/**
 * Determine a suitable initial rendering profile.
 */
export function getSceneProfile({
  viewportWidth = 1280,
  devicePixelRatio = 1,
  deviceMemory,
  hardwareConcurrency,
  saveData = false,
  effectiveType,
  reducedMotion = false,
} = {}) {

  const width =
    positiveNumber(viewportWidth, 1280)

  const nativeDpr =
    positiveNumber(devicePixelRatio, 1)

  const memory =
    positiveNumber(deviceMemory, Infinity)

  const cores =
    positiveNumber(hardwareConcurrency, Infinity)

  const mobile = width <= 767

  const lowPower =
    memory <= 4 ||
    cores <= 4

  let maxDpr

  if (lowPower) {
    maxDpr = 1
  } else if (mobile) {
    maxDpr = 1.25
  } else {
    maxDpr = 1.5
  }

  // Never render above the native device resolution.
  maxDpr = Math.min(
    maxDpr,
    nativeDpr
  )

  const minDpr = Math.min(
    0.75,
    maxDpr
  )

  const initialDpr = clamp(
    mobile || lowPower ? 1 : 1.25,
    minDpr,
    maxDpr
  )

  const slowConnection = [
    'slow-2g',
    '2g',
    '3g',
  ].includes(effectiveType)

  const autoLoad = !(
    saveData ||
    slowConnection ||
    reducedMotion
  )

  return {
    mobile,
    lowPower,
    nativeDpr,
    minDpr,
    maxDpr,
    initialDpr,
    saveData: Boolean(saveData),
    slowConnection,
    reducedMotion: Boolean(reducedMotion),
    autoLoad,
  }
}

/**
 * Initial adaptive quality state.
 */
export function createQualityState(profile) {
  return {
    dpr: profile.initialDpr,
    lowSamples: 0,
    highSamples: 0,
  }
}

/**
 * Update DPR using sustained frame-rate measurements.
 *
 * Consecutive samples prevent rapid quality changes.
 */
export function adaptSceneQuality(
  state,
  fps,
  profile
) {

  if (
    typeof fps !== 'number' ||
    !Number.isFinite(fps) ||
    fps <= 0
  ) {
    return state
  }

  let dpr = clamp(
    state.dpr,
    profile.minDpr,
    profile.maxDpr
  )

  let lowSamples = state.lowSamples

  let highSamples = state.highSamples

  if (fps < LOW_FPS) {

    lowSamples += 1
    highSamples = 0

    if (
      lowSamples >= LOW_SAMPLE_LIMIT
    ) {
      dpr = clamp(
        dpr - QUALITY_STEP,
        profile.minDpr,
        profile.maxDpr
      )

      lowSamples = 0
    }

  } else if (fps >= HIGH_FPS) {

    highSamples += 1
    lowSamples = 0

    if (
      highSamples >= HIGH_SAMPLE_LIMIT
    ) {
      dpr = clamp(
        dpr + QUALITY_STEP,
        profile.minDpr,
        profile.maxDpr
      )

      highSamples = 0
    }

  } else {

    // Stable frame rate: retain the current quality.
    lowSamples = 0
    highSamples = 0
  }

  return {
    dpr,
    lowSamples,
    highSamples,
  }
}

/**
 * Frame-rate calculation for the render monitor.
 */
export function calculateFps(
  frames,
  elapsedMs
) {
  if (
    !Number.isFinite(frames) ||
    !Number.isFinite(elapsedMs) ||
    frames < 0 ||
    elapsedMs <= 0
  ) {
    return null
  }

  return (
    frames * 1000
  ) / elapsedMs
}