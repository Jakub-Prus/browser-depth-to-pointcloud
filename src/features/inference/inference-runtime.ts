export const DEPTH_ESTIMATION_TASK = 'depth-estimation'

export const INFERENCE_BACKENDS = {
  fallback: 'wasm',
  preferred: 'webgpu',
} as const

export type InferenceBackend =
  (typeof INFERENCE_BACKENDS)[keyof typeof INFERENCE_BACKENDS]

export const DEPTH_MODELS = {
  depthAnythingV2Small: {
    id: 'depth-anything-v2-small',
    label: 'Depth Anything V2 Small',
    modelId: 'onnx-community/depth-anything-v2-small-ONNX',
    pipelineOptions: {
      dtype: 'fp32',
    },
  },
  depthAnythingV2Base: {
    id: 'depth-anything-v2-base',
    label: 'Depth Anything V2 Base',
    modelId: 'onnx-community/depth-anything-v2-base-ONNX',
  },
  depthAnythingV2Large: {
    id: 'depth-anything-v2-large',
    label: 'Depth Anything V2 Large',
    modelId: 'onnx-community/depth-anything-v2-large-ONNX',
  },
  dptHybridMidas: {
    id: 'dpt-hybrid-midas',
    label: 'MiDaS DPT Hybrid',
    modelId: 'Xenova/dpt-hybrid-midas',
  },
} as const

export type DepthModelId = (typeof DEPTH_MODELS)[keyof typeof DEPTH_MODELS]['id']

export interface DepthModelDefinition {
  id: DepthModelId
  label: string
  modelId: string
  pipelineOptions?: Pick<PipelineFactoryOptions, 'dtype'>
}

export const DEPTH_MODEL_OPTIONS: DepthModelDefinition[] = [
  DEPTH_MODELS.depthAnythingV2Small,
  DEPTH_MODELS.depthAnythingV2Base,
  DEPTH_MODELS.depthAnythingV2Large,
  DEPTH_MODELS.dptHybridMidas,
]

export const DEFAULT_DEPTH_MODEL_ID = DEPTH_MODELS.depthAnythingV2Small.id

export interface DepthTensor {
  data: ArrayLike<number>
  dims: number[]
}

export interface DepthEstimationResult {
  predicted_depth: DepthTensor
}

export interface DepthRuntimeInput {
  image: HTMLImageElement | ImageBitmap | ImageData | string
}

export interface DepthInferenceAdapter {
  backend: InferenceBackend
  dispose: () => Promise<void> | void
  estimateDepth: (input: DepthRuntimeInput) => Promise<DepthEstimationResult>
  modelId: string
}

export interface RuntimeInitializationError {
  attemptedBackends: InferenceBackend[]
  code: 'runtime-init-failed'
  message: string
}

export interface RuntimeInitializationFailure {
  error: RuntimeInitializationError
  status: 'error'
}

export interface RuntimeInitializationSuccess {
  adapter: DepthInferenceAdapter
  backend: InferenceBackend
  depthModelId: DepthModelId
  label: string
  modelId: string
  status: 'ready'
}

export type RuntimeInitializationResult =
  | RuntimeInitializationFailure
  | RuntimeInitializationSuccess

export interface RuntimeController {
  initialize: () => Promise<RuntimeInitializationResult>
}

export interface PipelineFactoryOptions {
  device?: 'webgpu'
  dtype?: 'fp32'
}

export interface DepthPipeline {
  (image: DepthRuntimeInput['image']): Promise<DepthEstimationResult>
  dispose?: () => Promise<void> | void
}

export type PipelineFactory = (
  task: typeof DEPTH_ESTIMATION_TASK,
  modelId: string,
  options?: PipelineFactoryOptions,
) => Promise<DepthPipeline>

interface RuntimeControllerOptions {
  depthModel: DepthModelDefinition
  pipelineFactory: PipelineFactory
  supportsWebGpu?: () => boolean
}

export const RUNTIME_ERROR_MESSAGE =
  'Runtime initialization failed. Retry with a new image.'

export const isWebGpuSupported = () =>
  typeof navigator !== 'undefined' && 'gpu' in navigator

const buildAdapter = (
  backend: InferenceBackend,
  depthModel: DepthModelDefinition,
  pipelineInstance: DepthPipeline,
): DepthInferenceAdapter => ({
  backend,
  dispose: async () => {
    await pipelineInstance.dispose?.()
  },
  estimateDepth: async ({ image }) => pipelineInstance(image),
  modelId: depthModel.modelId,
})

export const getDepthModelDefinition = (
  depthModelId: DepthModelId,
): DepthModelDefinition =>
  DEPTH_MODEL_OPTIONS.find((option) => option.id === depthModelId) ??
  DEPTH_MODELS.depthAnythingV2Small

const getRuntimeLabel = (
  backend: InferenceBackend,
  depthModel: DepthModelDefinition,
) => `${backend === 'webgpu' ? 'WebGPU' : 'WASM'} ready - ${depthModel.label}`

const getAttemptOrder = (supportsWebGpu: boolean): InferenceBackend[] =>
  supportsWebGpu
    ? [INFERENCE_BACKENDS.preferred, INFERENCE_BACKENDS.fallback]
    : [INFERENCE_BACKENDS.fallback]

export const createRuntimeController = ({
  depthModel,
  pipelineFactory,
  supportsWebGpu = isWebGpuSupported,
}: RuntimeControllerOptions): RuntimeController => ({
  initialize: async () => {
    const attemptedBackends: InferenceBackend[] = []

    for (const backend of getAttemptOrder(supportsWebGpu())) {
      attemptedBackends.push(backend)

      try {
        const pipelineInstance = await pipelineFactory(
          DEPTH_ESTIMATION_TASK,
          depthModel.modelId,
          {
            ...depthModel.pipelineOptions,
            ...(backend === INFERENCE_BACKENDS.preferred ? { device: 'webgpu' } : {}),
          },
        )

        return {
          adapter: buildAdapter(backend, depthModel, pipelineInstance),
          backend,
          depthModelId: depthModel.id,
          label: getRuntimeLabel(backend, depthModel),
          modelId: depthModel.modelId,
          status: 'ready',
        }
      } catch {
        continue
      }
    }

    return {
      error: {
        attemptedBackends,
        code: 'runtime-init-failed',
        message: RUNTIME_ERROR_MESSAGE,
      },
      status: 'error',
    }
  },
})
