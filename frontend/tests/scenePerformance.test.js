import test from 'node:test'

import assert from 'node:assert/strict'

import {
  getSceneProfile,
  createQualityState,
  adaptSceneQuality,
  calculateFps,
} from '../src/utils/scenePerformance.js'

const desktopProfile =
  getSceneProfile({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    hardwareConcurrency: 8,
    deviceMemory: 8,
  })

test(
  'Desktop rendering respects the maximum DPR',
  () => {

    assert.equal(
      desktopProfile.maxDpr,
      1.5
    )

    assert.equal(
      desktopProfile.initialDpr,
      1.25
    )
  }
)

test(
  'Mobile rendering uses a lower initial DPR',
  () => {

    const profile =
      getSceneProfile({
        viewportWidth: 390,
        devicePixelRatio: 3,
        hardwareConcurrency: 8,
      })

    assert.equal(
      profile.mobile,
      true
    )

    assert.equal(
      profile.initialDpr,
      1
    )

    assert.equal(
      profile.maxDpr,
      1.25
    )
  }
)

test(
  'Low-memory devices use lightweight rendering',
  () => {

    const profile =
      getSceneProfile({
        deviceMemory: 2,
        devicePixelRatio: 3,
      })

    assert.equal(
      profile.lowPower,
      true
    )

    assert.equal(
      profile.maxDpr,
      1
    )
  }
)

test(
  'Rendering never exceeds native device DPR',
  () => {

    const profile =
      getSceneProfile({
        devicePixelRatio: 1,
      })

    assert.equal(
      profile.maxDpr,
      1
    )
  }
)

test(
  'Data-saving mode prevents automatic 3D loading',
  () => {

    const profile =
      getSceneProfile({
        saveData: true,
      })

    assert.equal(
      profile.autoLoad,
      false
    )
  }
)

test(
  'Slow connections prevent automatic 3D loading',
  () => {

    for (const type of [
      'slow-2g',
      '2g',
      '3g',
    ]) {

      const profile =
        getSceneProfile({
          effectiveType: type,
        })

      assert.equal(
        profile.autoLoad,
        false
      )
    }
  }
)

test(
  'Reduced motion disables automatic 3D activation',
  () => {

    const profile =
      getSceneProfile({
        reducedMotion: true,
      })

    assert.equal(
      profile.autoLoad,
      false
    )
  }
)

test(
  'Normal connections support automatic activation',
  () => {

    const profile =
      getSceneProfile({
        effectiveType: '4g',
      })

    assert.equal(
      profile.autoLoad,
      true
    )
  }
)

test(
  'One low FPS sample does not reduce quality',
  () => {

    const initial =
      createQualityState(
        desktopProfile
      )

    const result =
      adaptSceneQuality(
        initial,
        25,
        desktopProfile
      )

    assert.equal(
      result.dpr,
      initial.dpr
    )

    assert.equal(
      result.lowSamples,
      1
    )
  }
)

test(
  'Sustained low FPS reduces rendering quality',
  () => {

    let state =
      createQualityState(
        desktopProfile
      )

    state = adaptSceneQuality(
      state,
      25,
      desktopProfile
    )

    state = adaptSceneQuality(
      state,
      25,
      desktopProfile
    )

    assert.equal(
      state.dpr,
      1
    )
  }
)

test(
  'DPR never falls below the configured minimum',
  () => {

    let state =
      createQualityState(
        desktopProfile
      )

    for (let i = 0; i < 20; i++) {

      state = adaptSceneQuality(
        state,
        15,
        desktopProfile
      )
    }

    assert.equal(
      state.dpr,
      desktopProfile.minDpr
    )
  }
)

test(
  'Sustained high FPS restores rendering quality',
  () => {

    let state =
      createQualityState(
        desktopProfile
      )

    for (let i = 0; i < 4; i++) {

      state = adaptSceneQuality(
        state,
        60,
        desktopProfile
      )
    }

    assert.equal(
      state.dpr,
      1.5
    )
  }
)

test(
  'DPR never exceeds the configured maximum',
  () => {

    let state =
      createQualityState(
        desktopProfile
      )

    for (let i = 0; i < 20; i++) {

      state = adaptSceneQuality(
        state,
        60,
        desktopProfile
      )
    }

    assert.equal(
      state.dpr,
      desktopProfile.maxDpr
    )
  }
)

test(
  'Stable FPS preserves rendering quality',
  () => {

    const initial =
      createQualityState(
        desktopProfile
      )

    const result =
      adaptSceneQuality(
        initial,
        45,
        desktopProfile
      )

    assert.equal(
      result.dpr,
      initial.dpr
    )
  }
)

test(
  'Invalid FPS measurements are ignored',
  () => {

    const initial =
      createQualityState(
        desktopProfile
      )

    for (const measurement of [
      NaN,
      Infinity,
      -1,
      0,
      undefined,
    ]) {

      const result =
        adaptSceneQuality(
          initial,
          measurement,
          desktopProfile
        )

      assert.equal(
        result,
        initial
      )
    }
  }
)

test(
  'FPS calculations use elapsed measurement time',
  () => {

    assert.equal(
      calculateFps(120, 2000),
      60
    )

    assert.equal(
      calculateFps(60, 2000),
      30
    )
  }
)

test(
  'Invalid frame measurements are rejected',
  () => {

    assert.equal(
      calculateFps(30, 0),
      null
    )

    assert.equal(
      calculateFps(-5, 1000),
      null
    )
  }
)