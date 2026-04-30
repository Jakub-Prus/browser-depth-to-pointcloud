import {
  createRuntimeController,
  DEFAULT_DEPTH_MODEL_ID,
  getDepthModelDefinition,
  type DepthModelId,
  type DepthPipeline,
  type PipelineFactory,
  type RuntimeController,
} from './inference-runtime'

const createTransformersPipelineFactory = (): PipelineFactory => {
  let pipelineLoader: Promise<typeof import('@huggingface/transformers').pipeline> | null = null

  return async (task, modelId, options) => {
    if (!pipelineLoader) {
      pipelineLoader = import('@huggingface/transformers').then(
        ({ pipeline }) => pipeline,
      )
    }

    const pipeline = await pipelineLoader
    const pipelineInstance = await pipeline(task, modelId, options)
    const wrappedPipeline: DepthPipeline = async (image) =>
      pipelineInstance(image as never) as ReturnType<DepthPipeline>

    wrappedPipeline.dispose = async () => {
      await pipelineInstance.dispose?.()
    }

    return wrappedPipeline
  }
}

export const createTransformersRuntimeController = (
  depthModelId: DepthModelId = DEFAULT_DEPTH_MODEL_ID,
): RuntimeController =>
  createRuntimeController({
    depthModel: getDepthModelDefinition(depthModelId),
    pipelineFactory: createTransformersPipelineFactory(),
  })

export { DEFAULT_DEPTH_MODEL_ID }
