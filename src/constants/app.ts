export const APP_TITLE = 'Browser Depth-to-Pointcloud Engine'

export const PANEL_IDS = {
  upload: 'upload-panel',
  status: 'status-panel',
  depthPreview: 'depth-preview-panel',
  viewer: 'viewer-panel',
} as const

export const WORKFLOW_STEPS = [
  'Upload a source image',
  'Initialize the depth runtime',
  'Review the generated depth map',
  'Explore the 3D point cloud',
] as const

export const EMPTY_STATE_MESSAGES = {
  upload: 'Image upload will land here in Slice 2. This panel will accept PNG and JPEG files.',
  status: 'No file selected yet. Once a workflow starts, runtime and processing updates will appear here.',
  depthPreview:
    'Depth preview will appear here after inference completes. This slice establishes the layout and status model only.',
  viewer:
    'The interactive viewer arrives in a later slice. This container reserves the final scene area and fallback states.',
} as const

export const STATUS_COPY = {
  idleTitle: 'Ready for image input',
  idleBody: 'The app shell is loaded. Upload, inference, and 3D rendering will populate this workflow as the next slices land.',
  loadingTitle: 'Preparing workflow',
  loadingBody: 'Setting up the next step. Runtime initialization and image processing progress will be reported here.',
  readyTitle: 'Workflow assets available',
  readyBody: 'Generated previews and point-cloud metadata are ready for review.',
  errorTitle: 'Action required',
} as const
