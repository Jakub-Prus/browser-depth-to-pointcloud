import {
  DEFAULT_DEPTH_MODEL_ID,
  type DepthModelId,
} from '../features/inference/inference-runtime'
import type { PointCloudData } from '../features/point-cloud/point-cloud'

export type ProcessingStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface DepthMapPreview {
  height: number
  url: string
  width: number
}

export interface WorkflowAssets {
  sourceImageUrl: string | null
  depthMap: DepthMapPreview | null
  pointCloud: PointCloudData | null
}

export interface SelectedFileSummary {
  name: string
  type: string
  sizeInBytes: number
  width: number
  height: number
}

export interface AppState {
  selectedFile: SelectedFileSummary | null
  selectedDepthModelId: DepthModelId
  processingStatus: ProcessingStatus
  runtimeLabel: string | null
  errorMessage: string | null
  assets: WorkflowAssets
}

export type AppAction =
  | {
      type: 'apply-image-selection'
      file: SelectedFileSummary
      sourceImageUrl: string
    }
  | { type: 'set-depth-model'; depthModelId: DepthModelId }
  | { type: 'set-processing-status'; status: Exclude<ProcessingStatus, 'error'> }
  | { type: 'set-runtime-label'; runtimeLabel: string | null }
  | { type: 'set-depth-map-preview'; depthMap: DepthMapPreview | null }
  | { type: 'set-point-cloud'; pointCloud: PointCloudData | null }
  | { type: 'set-error'; errorMessage: string; resetRuntimeLabel?: boolean }
  | { type: 'reset-workflow' }

export const createInitialAppState = (): AppState => ({
  selectedFile: null,
  selectedDepthModelId: DEFAULT_DEPTH_MODEL_ID,
  processingStatus: 'idle',
  runtimeLabel: null,
  errorMessage: null,
  assets: {
    sourceImageUrl: null,
    depthMap: null,
    pointCloud: null,
  },
})

const clearDerivedAssets = (sourceImageUrl: string | null): WorkflowAssets => ({
  sourceImageUrl,
  depthMap: null,
  pointCloud: null,
})

const clearGeneratedAssets = (state: AppState): AppState => ({
  ...state,
  assets: clearDerivedAssets(state.assets.sourceImageUrl),
})

export const appStateReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'apply-image-selection':
      return {
        ...state,
        selectedFile: action.file,
        runtimeLabel: null,
        errorMessage: null,
        assets: clearDerivedAssets(action.sourceImageUrl),
      }
    case 'set-depth-model':
      if (state.selectedDepthModelId === action.depthModelId) {
        return state
      }

      return {
        ...state,
        selectedDepthModelId: action.depthModelId,
        processingStatus: state.selectedFile ? 'loading' : 'idle',
        runtimeLabel: null,
        errorMessage: null,
        assets: clearDerivedAssets(state.assets.sourceImageUrl),
      }
    case 'set-processing-status':
      return {
        ...state,
        processingStatus: action.status,
        errorMessage: null,
      }
    case 'set-runtime-label':
      return {
        ...state,
        runtimeLabel: action.runtimeLabel,
      }
    case 'set-depth-map-preview':
      return {
        ...state,
        assets: {
          ...state.assets,
          depthMap: action.depthMap,
        },
      }
    case 'set-point-cloud':
      return {
        ...state,
        assets: {
          ...state.assets,
          pointCloud: action.pointCloud,
        },
      }
    case 'set-error':
      return {
        ...clearGeneratedAssets(state),
        processingStatus: 'error',
        runtimeLabel: action.resetRuntimeLabel ? null : state.runtimeLabel,
        errorMessage: action.errorMessage,
      }
    case 'reset-workflow':
      return createInitialAppState()
    default:
      return state
  }
}
