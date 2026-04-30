import {
  createRuntimeController,
  DEFAULT_DEPTH_MODEL_ID,
  DEPTH_ESTIMATION_TASK,
  DEPTH_MODELS,
  RUNTIME_ERROR_MESSAGE,
  getDepthModelDefinition,
  type DepthPipeline,
  type PipelineFactory,
} from './inference-runtime'

const createPipeline = (): DepthPipeline => {
  const pipeline: DepthPipeline = async () => ({
    predicted_depth: {
      data: Float32Array.from([1, 2, 3, 4]),
      dims: [2, 2],
    },
  })
  return pipeline
}

describe('createRuntimeController', () => {
  it('prefers webgpu when it is available', async () => {
    const pipelineFactory = vi.fn<PipelineFactory>().mockResolvedValue(createPipeline())
    const controller = createRuntimeController({
      depthModel: getDepthModelDefinition(DEFAULT_DEPTH_MODEL_ID),
      pipelineFactory,
      supportsWebGpu: () => true,
    })

    const result = await controller.initialize()

    expect(result.status).toBe('ready')
    if (result.status !== 'ready') {
      return
    }

    expect(result.backend).toBe('webgpu')
    expect(result.depthModelId).toBe(DEFAULT_DEPTH_MODEL_ID)
    expect(result.modelId).toBe(DEPTH_MODELS.depthAnythingV2Small.modelId)
    expect(result.label).toBe('WebGPU ready - Depth Anything V2 Small')
    expect(pipelineFactory).toHaveBeenCalledWith(
      DEPTH_ESTIMATION_TASK,
      DEPTH_MODELS.depthAnythingV2Small.modelId,
      { device: 'webgpu', dtype: 'fp32' },
    )
  })

  it('falls back to wasm when webgpu is unavailable', async () => {
    const pipelineFactory = vi.fn<PipelineFactory>().mockResolvedValue(createPipeline())
    const controller = createRuntimeController({
      depthModel: getDepthModelDefinition(DEFAULT_DEPTH_MODEL_ID),
      pipelineFactory,
      supportsWebGpu: () => false,
    })

    const result = await controller.initialize()

    expect(result.status).toBe('ready')
    if (result.status !== 'ready') {
      return
    }

    expect(result.backend).toBe('wasm')
    expect(pipelineFactory).toHaveBeenCalledWith(
      DEPTH_ESTIMATION_TASK,
      DEPTH_MODELS.depthAnythingV2Small.modelId,
      { dtype: 'fp32' },
    )
  })

  it('falls back to wasm when webgpu startup fails', async () => {
    const pipelineFactory = vi
      .fn<PipelineFactory>()
      .mockRejectedValueOnce(new Error('webgpu failed'))
      .mockResolvedValueOnce(createPipeline())

    const controller = createRuntimeController({
      depthModel: getDepthModelDefinition(DEFAULT_DEPTH_MODEL_ID),
      pipelineFactory,
      supportsWebGpu: () => true,
    })

    const result = await controller.initialize()

    expect(result.status).toBe('ready')
    if (result.status !== 'ready') {
      return
    }

    expect(result.backend).toBe('wasm')
    expect(pipelineFactory).toHaveBeenNthCalledWith(
      1,
      DEPTH_ESTIMATION_TASK,
      DEPTH_MODELS.depthAnythingV2Small.modelId,
      { device: 'webgpu', dtype: 'fp32' },
    )
    expect(pipelineFactory).toHaveBeenNthCalledWith(
      2,
      DEPTH_ESTIMATION_TASK,
      DEPTH_MODELS.depthAnythingV2Small.modelId,
      { dtype: 'fp32' },
    )
  })

  it('returns a controlled error object when startup fails everywhere', async () => {
    const pipelineFactory = vi.fn<PipelineFactory>().mockRejectedValue(new Error('boom'))
    const controller = createRuntimeController({
      depthModel: getDepthModelDefinition(DEFAULT_DEPTH_MODEL_ID),
      pipelineFactory,
      supportsWebGpu: () => true,
    })

    const result = await controller.initialize()

    expect(result).toEqual({
      error: {
        attemptedBackends: ['webgpu', 'wasm'],
        code: 'runtime-init-failed',
        message: RUNTIME_ERROR_MESSAGE,
      },
      status: 'error',
    })
  })
})
