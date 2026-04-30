import {
  type PropsWithChildren,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react'

import {
  appStateReducer,
  createInitialAppState,
  type AppState,
} from './app-state'
import { AppStateContext } from './app-state-context'
import type {
  DepthInferenceAdapter,
  DepthModelId,
  RuntimeController,
} from '../features/inference/inference-runtime'
import { RUNTIME_ERROR_MESSAGE } from '../features/inference/inference-runtime'
import {
  DEPTH_INFERENCE_ERROR_MESSAGE,
  createDepthMapPreview,
  createInferenceImage,
  parseDepthEstimationOutput,
} from '../features/depth-map/depth-processing'
import { createTransformersRuntimeController } from '../features/inference/transformers-runtime'
import {
  createPointCloudData,
  createPointCloudSourceImageData,
  POINT_CLOUD_GENERATION_ERROR_MESSAGE,
} from '../features/point-cloud/point-cloud'

const RUNTIME_INITIALIZING_LABEL = 'Starting depth runtime'
const WORKFLOW_ERROR_MESSAGES = new Set([
  DEPTH_INFERENCE_ERROR_MESSAGE,
  POINT_CLOUD_GENERATION_ERROR_MESSAGE,
  RUNTIME_ERROR_MESSAGE,
])

interface ActiveRuntime {
  adapter: DepthInferenceAdapter
  label: string
  selectedDepthModelId: DepthModelId
}

const getWorkflowErrorMessage = (error: unknown) => {
  if (error instanceof Error && WORKFLOW_ERROR_MESSAGES.has(error.message)) {
    return error.message
  }

  return DEPTH_INFERENCE_ERROR_MESSAGE
}

export const AppStateProvider = ({
  children,
  initialState,
  runtimeController,
  runtimeControllerFactory,
}: PropsWithChildren<{
  initialState?: AppState
  runtimeController?: RuntimeController
  runtimeControllerFactory?: (depthModelId: DepthModelId) => RuntimeController
}>) => {
  const [state, dispatch] = useReducer(
    appStateReducer,
    initialState ?? createInitialAppState(),
  )
  const runtimeRef = useRef<ActiveRuntime | null>(null)
  const activeRuntimeController = useMemo(
    () =>
      runtimeController ??
      runtimeControllerFactory?.(state.selectedDepthModelId) ??
      createTransformersRuntimeController(state.selectedDepthModelId),
    [runtimeController, runtimeControllerFactory, state.selectedDepthModelId],
  )

  useEffect(() => {
    return () => {
      void runtimeRef.current?.adapter.dispose()
    }
  }, [])

  useEffect(() => {
    const sourceImageUrl = state.assets.sourceImageUrl
    const selectedFile = state.selectedFile
    const selectedDepthModelId = state.selectedDepthModelId

    if (!sourceImageUrl || !selectedFile) {
      void runtimeRef.current?.adapter.dispose()
      runtimeRef.current = null
      return
    }

    if (
      runtimeRef.current &&
      runtimeRef.current.selectedDepthModelId !== selectedDepthModelId
    ) {
      void runtimeRef.current.adapter.dispose()
      runtimeRef.current = null
    }

    let isCancelled = false

    dispatch({ type: 'set-processing-status', status: 'loading' })
    dispatch({
      type: 'set-runtime-label',
      runtimeLabel: runtimeRef.current?.label ?? RUNTIME_INITIALIZING_LABEL,
    })

    const runDepthWorkflow = async () => {
      try {
        let activeRuntime = runtimeRef.current

        if (!activeRuntime) {
          const result = await activeRuntimeController.initialize()

          if (isCancelled) {
            if (result.status === 'ready') {
              await result.adapter.dispose()
            }

            return
          }

          if (result.status === 'error') {
            dispatch({
              type: 'set-error',
              errorMessage: result.error.message,
              resetRuntimeLabel: true,
            })
            return
          }

          activeRuntime = {
            adapter: result.adapter,
            label: result.label,
            selectedDepthModelId: result.depthModelId,
          }
          runtimeRef.current = activeRuntime
          dispatch({ type: 'set-runtime-label', runtimeLabel: result.label })
        }

        const inferenceImage = await createInferenceImage(sourceImageUrl, {
          height: selectedFile.height,
          width: selectedFile.width,
        })

        if (isCancelled) {
          return
        }

        const output = await activeRuntime.adapter.estimateDepth({
          image: inferenceImage,
        })

        if (isCancelled) {
          return
        }

        const depthMapData = parseDepthEstimationOutput(output)
        const depthMap = createDepthMapPreview(depthMapData)
        const pointCloudSourceImage = await createPointCloudSourceImageData(
          inferenceImage,
          {
            height: depthMapData.height,
            width: depthMapData.width,
          },
        )

        if (isCancelled) {
          return
        }

        const pointCloud = createPointCloudData(
          depthMapData,
          pointCloudSourceImage,
        )

        dispatch({ type: 'set-depth-map-preview', depthMap })
        dispatch({ type: 'set-point-cloud', pointCloud })
        dispatch({ type: 'set-processing-status', status: 'ready' })
      } catch (error) {
        if (isCancelled) {
          return
        }

        dispatch({
          type: 'set-error',
          errorMessage:
            runtimeRef.current === null
              ? RUNTIME_ERROR_MESSAGE
              : getWorkflowErrorMessage(error),
          resetRuntimeLabel: runtimeRef.current === null,
        })
      }
    }

    void runDepthWorkflow()

    return () => {
      isCancelled = true
    }
  }, [
    activeRuntimeController,
    state.assets.sourceImageUrl,
    state.selectedDepthModelId,
    state.selectedFile,
  ])

  return (
    <AppStateContext.Provider value={{ state, dispatch }}>
      {children}
    </AppStateContext.Provider>
  )
}
