import type { ProcessingStatus } from '../app/app-state'

export const APP_TITLE = 'Browser Depth-to-Pointcloud Engine'
export const APP_SUBTITLE = 'Single image to depth and point cloud'
export const PRIMARY_ACTION_LABEL = 'Select image'
export const REPLACE_ACTION_LABEL = 'Replace image'
export const RESET_ACTION_LABEL = 'Reset'

export const PANEL_IDS = {
  upload: 'upload-panel',
  status: 'status-panel',
  depthPreview: 'depth-preview-panel',
  viewer: 'viewer-panel',
} as const

export const PANEL_HINTS = {
  upload:
    'PNG and JPEG only. Images stay local in the browser. Oversized inputs are blocked before processing.',
  status: 'File details, model selection, runtime state, and recoverable errors appear here.',
  depthPreview: 'The depth view appears after inference completes.',
  viewer: 'The point cloud view and camera controls appear after generation.',
} as const

export const EMPTY_STATE_LABELS = {
  upload: 'Waiting for image',
  depthPreview: 'No depth map',
  viewer: 'No point cloud',
} as const

export const UPLOAD_PANEL_LABELS = {
  previewAltPrefix: 'Preview of',
  previewTitle: 'Source preview',
  ready: 'Image loaded',
} as const

export const DEPTH_PANEL_LABELS = {
  loading: 'Preparing depth map',
  previewAltPrefix: 'Depth preview for',
  previewTitle: 'Normalized depth map',
} as const

export const VIEWER_PANEL_LABELS = {
  errorBody: 'Resolve the workflow error, then try another image.',
  error: 'Viewer unavailable',
  exportHint:
    'Download the current point cloud as an ASCII PLY file with vertex positions and colors.',
  loading: 'Generating point cloud',
  pointCountSuffix: 'points',
  ready: 'Colorized point cloud',
  viewerAriaLabel: 'Point cloud viewer',
} as const

export const STATUS_TITLES: Record<ProcessingStatus, string> = {
  idle: 'Idle',
  loading: 'Loading',
  ready: 'Ready',
  error: 'Error',
}

export const STATUS_BODIES: Partial<Record<ProcessingStatus, string>> = {
  loading: 'Preparing the next step.',
}

export const STATUS_PANEL_LABELS = {
  depthModel: 'Depth model',
  modelSwitchHelp:
    'Switch models to compare quality and rerun inference on the current image. Base and Large are heavier and may take longer to load.',
} as const

export const STATUS_FALLBACK_ERROR = 'An unknown error occurred.'
export const STATUS_RUNTIME_UNAVAILABLE = 'Unavailable'
