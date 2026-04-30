import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { AppShell } from './app-shell'
import { type AppState, createInitialAppState } from './app-state'
import { AppStateProvider } from './app-state-provider'
import {
  IMAGE_VALIDATION_MESSAGES,
  MAX_IMAGE_FILE_SIZE_BYTES,
} from '../features/upload/image-file'
import {
  DEFAULT_DEPTH_MODEL_ID,
  DEPTH_MODELS,
  RUNTIME_ERROR_MESSAGE,
  getDepthModelDefinition,
  type DepthEstimationResult,
  type DepthModelId,
  type RuntimeController,
} from '../features/inference/inference-runtime'
import { downloadPointCloudAsPly } from '../features/export/point-cloud-export'

vi.mock('../features/export/point-cloud-export', async () => {
  const actual = await vi.importActual<typeof import('../features/export/point-cloud-export')>(
    '../features/export/point-cloud-export',
  )

  return {
    ...actual,
    downloadPointCloudAsPly: vi.fn(),
  }
})

const defaultDepthModel = getDepthModelDefinition(DEFAULT_DEPTH_MODEL_ID)

vi.mock('../features/viewer/point-cloud-scene', () => ({
  PointCloudScene: ({
    pointCloud,
  }: {
    pointCloud: {
      pointCount: number
    }
  }) => <div data-testid="point-cloud-viewer">{pointCloud.pointCount}</div>,
}))

const createDepthOutput = (
  values = [1, 2, 3, 4],
  width = 2,
  height = 2,
): DepthEstimationResult => ({
  predicted_depth: {
    data: Float32Array.from(values),
    dims: [height, width],
  },
})

const createRuntimeController = (
  initialize: RuntimeController['initialize'] = async () => ({
    adapter: {
      backend: 'webgpu',
      dispose: async () => {},
      estimateDepth: async () => createDepthOutput(),
      modelId: defaultDepthModel.modelId,
    },
    backend: 'webgpu',
    depthModelId: DEFAULT_DEPTH_MODEL_ID,
    label: `WebGPU ready - ${defaultDepthModel.label}`,
    modelId: defaultDepthModel.modelId,
    status: 'ready',
  }),
): RuntimeController => ({
  initialize,
})

const renderAppShell = (
  initialState?: AppState,
  runtimeController = createRuntimeController(),
  runtimeControllerFactory?: (depthModelId: DepthModelId) => RuntimeController,
) =>
  render(
    <AppStateProvider
      initialState={initialState}
      runtimeController={
        runtimeControllerFactory ? undefined : runtimeController
      }
      runtimeControllerFactory={runtimeControllerFactory}
    >
      <AppShell />
    </AppStateProvider>,
  )

describe('AppShell', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:preview'),
      writable: true,
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
      writable: true,
    })

    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value: vi.fn(() => ({
        createImageData: (width: number, height: number) => ({
          data: new Uint8ClampedArray(width * height * 4),
          height,
          width,
        }),
        drawImage: vi.fn(),
        getImageData: (
          _x: number,
          _y: number,
          width: number,
          height: number,
        ) => ({
          data: Uint8ClampedArray.from([
            255, 0, 0, 255,
            0, 255, 0, 255,
            0, 0, 255, 255,
            255, 255, 0, 255,
          ]),
          height,
          width,
        }),
        putImageData: vi.fn(),
      })),
      writable: true,
    })
    Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
      configurable: true,
      value: vi.fn(() => 'data:image/png;base64,depth-preview'),
      writable: true,
    })

    class MockImage {
      onerror: (() => void) | null = null
      onload: (() => void) | null = null
      naturalHeight = 900
      naturalWidth = 1600

      set src(_value: string) {
        this.onload?.()
      }
    }

    vi.stubGlobal('Image', MockImage)
  })

  it('renders the simplified initial workflow state', () => {
    renderAppShell()

    expect(
      screen.getByRole('heading', { name: 'Browser Depth-to-Pointcloud Engine' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Select image')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Image' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Status' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Depth' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Viewer' })).toBeInTheDocument()
    expect(screen.getByLabelText('Depth model')).toHaveValue(DEFAULT_DEPTH_MODEL_ID)
    expect(screen.getByRole('option', { name: 'Depth Anything V2 Small' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Depth Anything V2 Base' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Depth Anything V2 Large' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'MiDaS DPT Hybrid' })).toBeInTheDocument()
    expect(screen.getByText('Waiting for image')).toBeInTheDocument()
    expect(screen.getByText('No depth map')).toBeInTheDocument()
    expect(screen.getByText('No point cloud')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export PLY' })).toBeDisabled()
    expect(screen.getAllByText('Idle')).not.toHaveLength(0)
  })

  it('reveals non-critical help on hover', async () => {
    const user = userEvent.setup()

    renderAppShell()

    await user.hover(screen.getByRole('button', { name: 'More about image' }))

    expect(screen.getByRole('tooltip')).toHaveTextContent(
      'PNG and JPEG only. Images stay local in the browser. Oversized inputs are blocked before processing.',
    )
  })

  it('accepts a valid png upload and shows the preview immediately', async () => {
    const user = userEvent.setup()

    renderAppShell()

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['pixel-data'], 'room.png', { type: 'image/png' }),
    )

    expect(await screen.findByAltText('Preview of room.png')).toBeInTheDocument()
    expect(screen.getByText('Source preview')).toBeInTheDocument()
    expect(screen.getByText('1600 x 900')).toBeInTheDocument()
    expect(screen.getByText('Image loaded')).toBeInTheDocument()
    expect(
      screen.getByText(`WebGPU ready - ${defaultDepthModel.label}`),
    ).toBeInTheDocument()
    expect(await screen.findByAltText('Depth preview for room.png')).toBeInTheDocument()
    expect(screen.getByText('Normalized depth map')).toBeInTheDocument()
    expect(screen.getByText('2 x 2')).toBeInTheDocument()
    expect(await screen.findByTestId('point-cloud-viewer')).toHaveTextContent('4')
    expect(screen.getByText('Colorized point cloud')).toBeInTheDocument()
    expect(screen.getByText('room.png - 1600 x 900 - 10 bytes')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export PLY' })).toBeEnabled()
  })

  it('exports the current point cloud as ply once generation succeeds', async () => {
    const user = userEvent.setup()

    renderAppShell()

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['pixel-data'], 'room.png', { type: 'image/png' }),
    )

    await user.click(await screen.findByRole('button', { name: 'Export PLY' }))

    expect(downloadPointCloudAsPly).toHaveBeenCalledTimes(1)
    expect(downloadPointCloudAsPly).toHaveBeenCalledWith(
      expect.objectContaining({
        fileName: 'room-point-cloud.ply',
        pointCloud: expect.objectContaining({
          pointCount: 4,
        }),
      }),
    )
    expect(screen.getByText('PLY export created.')).toBeInTheDocument()
  })

  it('rejects unsupported file types with a recoverable error', async () => {
    const user = userEvent.setup({ applyAccept: false })

    renderAppShell()

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['gif-data'], 'room.gif', { type: 'image/gif' }),
    )

    expect(
      await screen.findByText(IMAGE_VALIDATION_MESSAGES.invalidType),
    ).toBeInTheDocument()
    expect(screen.queryByAltText('Preview of room.gif')).not.toBeInTheDocument()
    expect(screen.getByText('Choose another image')).toBeInTheDocument()
  })

  it('triggers the oversized input guard path', async () => {
    const user = userEvent.setup()

    renderAppShell()

    await user.upload(
      screen.getByLabelText('Select image'),
      new File([new Uint8Array(MAX_IMAGE_FILE_SIZE_BYTES + 1)], 'large.png', {
        type: 'image/png',
      }),
    )

    expect(
      await screen.findByText(IMAGE_VALIDATION_MESSAGES.oversizedFile),
    ).toBeInTheDocument()
    expect(screen.queryByAltText('Preview of large.png')).not.toBeInTheDocument()
  })

  it('resets the workflow after a successful upload', async () => {
    const user = userEvent.setup()

    renderAppShell()

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['pixel-data'], 'room.jpg', { type: 'image/jpeg' }),
    )

    await user.click(await screen.findByRole('button', { name: 'Reset' }))

    expect(screen.queryByAltText('Preview of room.jpg')).not.toBeInTheDocument()
    expect(screen.queryByText('Image loaded')).not.toBeInTheDocument()
    expect(screen.getByText('Waiting for image')).toBeInTheDocument()
    expect(screen.getByText('None')).toBeInTheDocument()
  })

  it('reuses the initialized runtime across image replacements', async () => {
    const user = userEvent.setup()
    const initialize = vi.fn<RuntimeController['initialize']>(async () => ({
      adapter: {
        backend: 'webgpu',
        dispose: async () => {},
        estimateDepth: async () => createDepthOutput(),
        modelId: defaultDepthModel.modelId,
      },
      backend: 'webgpu',
      depthModelId: DEFAULT_DEPTH_MODEL_ID,
      label: `WebGPU ready - ${defaultDepthModel.label}`,
      modelId: defaultDepthModel.modelId,
      status: 'ready',
    }))

    renderAppShell(undefined, createRuntimeController(initialize))

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['first-image'], 'first-room.png', { type: 'image/png' }),
    )

    await waitFor(() => {
      expect(initialize).toHaveBeenCalledTimes(1)
    })

    await user.upload(
      screen.getByLabelText('Replace image'),
      new File(['second-image'], 'second-room.png', { type: 'image/png' }),
    )

    await waitFor(() => {
      expect(initialize).toHaveBeenCalledTimes(1)
    })

    expect(await screen.findByAltText('Preview of second-room.png')).toBeInTheDocument()
    expect(await screen.findByAltText('Depth preview for second-room.png')).toBeInTheDocument()
  })

  it('reruns inference when the selected depth model changes', async () => {
    const user = userEvent.setup()
    const initializeByModel = vi.fn(
      async (depthModelId: DepthModelId) => {
        const depthModel = getDepthModelDefinition(depthModelId)

        return {
          adapter: {
            backend: 'webgpu' as const,
            dispose: async () => {},
            estimateDepth: async () => createDepthOutput(),
            modelId: depthModel.modelId,
          },
          backend: 'webgpu' as const,
          depthModelId,
          label: `WebGPU ready - ${depthModel.label}`,
          modelId: depthModel.modelId,
          status: 'ready' as const,
        }
      },
    )

    renderAppShell(
      undefined,
      undefined,
      (depthModelId) => ({
        initialize: () => initializeByModel(depthModelId),
      }),
    )

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['pixel-data'], 'room.png', { type: 'image/png' }),
    )

    expect(
      await screen.findByText(`WebGPU ready - ${defaultDepthModel.label}`),
    ).toBeInTheDocument()

    await user.selectOptions(
      screen.getByLabelText('Depth model'),
      DEPTH_MODELS.dptHybridMidas.id,
    )

    expect(
      await screen.findByText('WebGPU ready - MiDaS DPT Hybrid'),
    ).toBeInTheDocument()
    expect(initializeByModel).toHaveBeenNthCalledWith(1, DEFAULT_DEPTH_MODEL_ID)
    expect(initializeByModel).toHaveBeenNthCalledWith(
      2,
      DEPTH_MODELS.dptHybridMidas.id,
    )
  })

  it('shows loading state without stale error messaging', () => {
    const loadingState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'loading',
      runtimeLabel: 'Bootstrapping runtime',
    }

    renderAppShell(loadingState)

    expect(screen.getAllByText('Loading')).not.toHaveLength(0)
    expect(screen.queryByText('Error')).not.toBeInTheDocument()
    expect(screen.getByText('Bootstrapping runtime')).toBeInTheDocument()
  })

  it('shows the fallback runtime when webgpu startup is unavailable', async () => {
    const user = userEvent.setup()

    renderAppShell(
      undefined,
      createRuntimeController(async () => ({
        adapter: {
          backend: 'wasm',
          dispose: async () => {},
          estimateDepth: async () => createDepthOutput(),
          modelId: defaultDepthModel.modelId,
        },
        backend: 'wasm',
        depthModelId: DEFAULT_DEPTH_MODEL_ID,
        label: `WASM ready - ${defaultDepthModel.label}`,
        modelId: defaultDepthModel.modelId,
        status: 'ready',
      })),
    )

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['pixel-data'], 'room.png', { type: 'image/png' }),
    )

    expect(
      await screen.findByText(`WASM ready - ${defaultDepthModel.label}`),
    ).toBeInTheDocument()
    expect(await screen.findByAltText('Depth preview for room.png')).toBeInTheDocument()
  })

  it('shows the error state and keeps the message recoverable', () => {
    const errorState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'error',
      errorMessage: RUNTIME_ERROR_MESSAGE,
    }

    renderAppShell(errorState)

    expect(screen.getAllByText('Error')).not.toHaveLength(0)
    expect(screen.getByText(RUNTIME_ERROR_MESSAGE)).toBeInTheDocument()
    expect(screen.getByText('Unavailable')).toBeInTheDocument()
    expect(screen.queryByText('Preparing the next step.')).not.toBeInTheDocument()
  })

  it('shows a recoverable error when depth inference fails after runtime startup', async () => {
    const user = userEvent.setup()

    renderAppShell(
      undefined,
      createRuntimeController(async () => ({
        adapter: {
          backend: 'webgpu',
          dispose: async () => {},
          estimateDepth: async () => {
            throw new Error('depth failed')
          },
          modelId: defaultDepthModel.modelId,
        },
        backend: 'webgpu',
        depthModelId: DEFAULT_DEPTH_MODEL_ID,
        label: `WebGPU ready - ${defaultDepthModel.label}`,
        modelId: defaultDepthModel.modelId,
        status: 'ready',
      })),
    )

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['pixel-data'], 'room.png', { type: 'image/png' }),
    )

    expect(
      await screen.findByText('Depth inference failed. Retry with a new image.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(`WebGPU ready - ${defaultDepthModel.label}`),
    ).toBeInTheDocument()
    expect(screen.getByText('No depth map')).toBeInTheDocument()
  })

  it('shows a controlled runtime initialization failure after upload', async () => {
    const user = userEvent.setup()

    renderAppShell(
      undefined,
      createRuntimeController(async () => ({
        error: {
          attemptedBackends: ['webgpu', 'wasm'],
          code: 'runtime-init-failed',
          message: RUNTIME_ERROR_MESSAGE,
        },
        status: 'error',
      })),
    )

    await user.upload(
      screen.getByLabelText('Select image'),
      new File(['pixel-data'], 'room.png', { type: 'image/png' }),
    )

    expect(
      await screen.findByText(RUNTIME_ERROR_MESSAGE),
    ).toBeInTheDocument()
    expect(screen.getByText('Unavailable')).toBeInTheDocument()
    expect(
      screen.queryByText(`WebGPU ready - ${defaultDepthModel.label}`),
    ).not.toBeInTheDocument()
  })
})
