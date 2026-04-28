export type ProcessingStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface WorkflowAssets {
  sourceImageUrl: string | null
  depthMapUrl: string | null
  pointCloudPointCount: number | null
}

export interface SelectedFileSummary {
  name: string
  type: string
  sizeInBytes: number
}

export interface AppState {
  selectedFile: SelectedFileSummary | null
  processingStatus: ProcessingStatus
  runtimeLabel: string | null
  errorMessage: string | null
  assets: WorkflowAssets
}

export type AppAction =
  | { type: 'select-file'; file: SelectedFileSummary | null }
  | { type: 'set-processing-status'; status: Exclude<ProcessingStatus, 'error'> }
  | { type: 'set-runtime-label'; runtimeLabel: string | null }
  | { type: 'set-source-image-url'; sourceImageUrl: string | null }
  | { type: 'set-depth-map-url'; depthMapUrl: string | null }
  | { type: 'set-point-cloud-point-count'; pointCloudPointCount: number | null }
  | { type: 'set-error'; errorMessage: string }
  | { type: 'reset-workflow' }

export const createInitialAppState = (): AppState => ({
  selectedFile: null,
  processingStatus: 'idle',
  runtimeLabel: null,
  errorMessage: null,
  assets: {
    sourceImageUrl: null,
    depthMapUrl: null,
    pointCloudPointCount: null,
  },
})

const clearGeneratedAssets = (state: AppState): AppState => ({
  ...state,
  assets: {
    sourceImageUrl: null,
    depthMapUrl: null,
    pointCloudPointCount: null,
  },
})

export const appStateReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'select-file':
      return {
        ...state,
        selectedFile: action.file,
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
    case 'set-source-image-url':
      return {
        ...state,
        assets: {
          ...state.assets,
          sourceImageUrl: action.sourceImageUrl,
        },
      }
    case 'set-depth-map-url':
      return {
        ...state,
        assets: {
          ...state.assets,
          depthMapUrl: action.depthMapUrl,
        },
      }
    case 'set-point-cloud-point-count':
      return {
        ...state,
        assets: {
          ...state.assets,
          pointCloudPointCount: action.pointCloudPointCount,
        },
      }
    case 'set-error':
      return {
        ...clearGeneratedAssets(state),
        processingStatus: 'error',
        errorMessage: action.errorMessage,
      }
    case 'reset-workflow':
      return createInitialAppState()
    default:
      return state
  }
}
