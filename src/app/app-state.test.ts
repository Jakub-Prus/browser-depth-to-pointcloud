import { appStateReducer, createInitialAppState, type AppState } from './app-state'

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
      assets: {
        sourceImageUrl: 'blob:source',
        depthMapUrl: 'blob:depth',
        pointCloudPointCount: 4096,
      },
    }

    const nextState = appStateReducer(readyState, {
      type: 'set-error',
      errorMessage: 'Inference failed',
    })

    expect(nextState.processingStatus).toBe('error')
    expect(nextState.assets).toEqual({
      sourceImageUrl: null,
      depthMapUrl: null,
      pointCloudPointCount: null,
    })
  })

  it('resets the workflow to the initial state', () => {
    const state: AppState = {
      selectedFile: {
        name: 'room.png',
        type: 'image/png',
        sizeInBytes: 1024,
      },
      processingStatus: 'ready',
      runtimeLabel: 'webgpu',
      errorMessage: null,
      assets: {
        sourceImageUrl: 'blob:source',
        depthMapUrl: null,
        pointCloudPointCount: 2048,
      },
    }

    const nextState = appStateReducer(state, { type: 'reset-workflow' })

    expect(nextState).toEqual(createInitialAppState())
  })
})
