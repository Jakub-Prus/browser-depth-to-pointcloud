import { DEPTH_MODELS } from '../features/inference/inference-runtime'
import type { PointCloudData } from '../features/point-cloud/point-cloud'
import { appStateReducer, createInitialAppState, type AppState } from './app-state'

const pointCloudFixture: PointCloudData = {
  bounds: {
    center: [0, 0, 0],
    max: [1, 1, 1],
    min: [-1, -1, -1],
    radius: 1,
  },
  colors: Uint8Array.from([255, 255, 255]),
  height: 1,
  pointCount: 1,
  positions: Float32Array.from([0, 0, 0]),
  width: 1,
}

describe('appStateReducer', () => {
  it('clears stale errors when loading restarts', () => {
    const erroredState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'error',
      errorMessage: 'Previous failure',
    }

    const nextState = appStateReducer(erroredState, {
      type: 'set-processing-status',
      status: 'loading',
    })

    expect(nextState.processingStatus).toBe('loading')
    expect(nextState.errorMessage).toBeNull()
  })

  it('drops generated assets when an error occurs', () => {
    const readyState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'ready',
      runtimeLabel: 'WebGPU ready - MiDaS DPT Hybrid',
      selectedFile: {
        height: 900,
        name: 'room.png',
        sizeInBytes: 1024,
        type: 'image/png',
        width: 1600,
      },
      assets: {
        sourceImageUrl: 'blob:source',
        depthMap: {
          height: 576,
          url: 'blob:depth',
          width: 1024,
        },
        pointCloud: pointCloudFixture,
      },
    }

    const nextState = appStateReducer(readyState, {
      type: 'set-error',
      errorMessage: 'Inference failed',
      resetRuntimeLabel: false,
    })

    expect(nextState.processingStatus).toBe('error')
    expect(nextState.runtimeLabel).toBe('WebGPU ready - MiDaS DPT Hybrid')
    expect(nextState.assets).toEqual({
      sourceImageUrl: 'blob:source',
      depthMap: null,
      pointCloud: null,
    })
  })

  it('switches the depth model and clears derived assets', () => {
    const readyState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'ready',
      runtimeLabel: 'WebGPU ready - Depth Anything V2 Small',
      selectedFile: {
        height: 900,
        name: 'room.png',
        sizeInBytes: 1024,
        type: 'image/png',
        width: 1600,
      },
      assets: {
        sourceImageUrl: 'blob:source',
        depthMap: {
          height: 576,
          url: 'blob:depth',
          width: 1024,
        },
        pointCloud: pointCloudFixture,
      },
    }

    const nextState = appStateReducer(readyState, {
      type: 'set-depth-model',
      depthModelId: DEPTH_MODELS.dptHybridMidas.id,
    })

    expect(nextState.selectedDepthModelId).toBe(DEPTH_MODELS.dptHybridMidas.id)
    expect(nextState.processingStatus).toBe('loading')
    expect(nextState.runtimeLabel).toBeNull()
    expect(nextState.assets).toEqual({
      sourceImageUrl: 'blob:source',
      depthMap: null,
      pointCloud: null,
    })
  })

  it('applies a successful image selection atomically', () => {
    const readyState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'ready',
      runtimeLabel: 'WebGPU ready - MiDaS DPT Hybrid',
      assets: {
        sourceImageUrl: 'blob:previous',
        depthMap: {
          height: 576,
          url: 'blob:depth',
          width: 1024,
        },
        pointCloud: pointCloudFixture,
      },
    }

    const nextState = appStateReducer(readyState, {
      type: 'apply-image-selection',
      file: {
        height: 768,
        name: 'next-room.png',
        sizeInBytes: 2048,
        type: 'image/png',
        width: 1024,
      },
      sourceImageUrl: 'blob:next',
    })

    expect(nextState.selectedFile).toEqual({
      height: 768,
      name: 'next-room.png',
      sizeInBytes: 2048,
      type: 'image/png',
      width: 1024,
    })
    expect(nextState.runtimeLabel).toBeNull()
    expect(nextState.errorMessage).toBeNull()
    expect(nextState.assets).toEqual({
      sourceImageUrl: 'blob:next',
      depthMap: null,
      pointCloud: null,
    })
  })

  it('clears the runtime label for startup failures', () => {
    const erroredState: AppState = {
      ...createInitialAppState(),
      runtimeLabel: 'WebGPU ready - MiDaS DPT Hybrid',
      assets: {
        sourceImageUrl: 'blob:source',
        depthMap: null,
        pointCloud: null,
      },
    }

    const nextState = appStateReducer(erroredState, {
      type: 'set-error',
      errorMessage: 'Runtime initialization failed',
      resetRuntimeLabel: true,
    })

    expect(nextState.runtimeLabel).toBeNull()
  })

  it('resets the workflow to the initial state', () => {
    const state: AppState = {
      selectedFile: {
        height: 900,
        name: 'room.png',
        type: 'image/png',
        sizeInBytes: 1024,
        width: 1600,
      },
      selectedDepthModelId: DEPTH_MODELS.depthAnythingV2Small.id,
      processingStatus: 'ready',
      runtimeLabel: 'webgpu',
      errorMessage: null,
      assets: {
        sourceImageUrl: 'blob:source',
        depthMap: null,
        pointCloud: pointCloudFixture,
      },
    }

    const nextState = appStateReducer(state, { type: 'reset-workflow' })

    expect(nextState).toEqual(createInitialAppState())
  })
})
