import { loadImageFromUrl } from '../shared/browser-image'
import { getNumericRange } from '../shared/numeric-range'

const FULL_DEPTH_RANGE = 255
const FLAT_DEPTH_PREVIEW_VALUE = 128
const PIXEL_CHANNEL_COUNT = 4

export const DEFAULT_INPUT_MAX_SIZE = 1_536
export const DEPTH_PREVIEW_IMAGE_MIME_TYPE = 'image/png'
export const DEPTH_INFERENCE_ERROR_MESSAGE =
  'Depth inference failed. Retry with a new image.'

export interface ImageDimensions {
  height: number
  width: number
}

export interface DepthMapData {
  height: number
  values: Float32Array
  width: number
}

interface DepthTensorLike {
  data: ArrayLike<number>
  dims: number[]
}

interface DepthEstimationOutputLike {
  predicted_depth: DepthTensorLike
}

const hasDepthEstimationOutput = (
  value: unknown,
): value is DepthEstimationOutputLike => {
  if (!value || typeof value !== 'object') {
    return false
  }

  if (!('predicted_depth' in value)) {
    return false
  }

  const { predicted_depth: predictedDepth } = value

  if (!predictedDepth || typeof predictedDepth !== 'object') {
    return false
  }

  return 'dims' in predictedDepth && 'data' in predictedDepth
}

export const getConstrainedImageDimensions = (
  dimensions: ImageDimensions,
  maxSize = DEFAULT_INPUT_MAX_SIZE,
): ImageDimensions => {
  const longestSide = Math.max(dimensions.width, dimensions.height)

  if (longestSide <= maxSize) {
    return dimensions
  }

  const scale = maxSize / longestSide

  return {
    height: Math.max(1, Math.round(dimensions.height * scale)),
    width: Math.max(1, Math.round(dimensions.width * scale)),
  }
}

export const createInferenceImage = async (
  sourceImageUrl: string,
  dimensions: ImageDimensions,
): Promise<string> => {
  const constrainedDimensions = getConstrainedImageDimensions(dimensions)

  if (
    constrainedDimensions.width === dimensions.width &&
    constrainedDimensions.height === dimensions.height
  ) {
    return sourceImageUrl
  }

  const image = await loadImageFromUrl(
    sourceImageUrl,
    DEPTH_INFERENCE_ERROR_MESSAGE,
  )
  const canvas = document.createElement('canvas')
  canvas.width = constrainedDimensions.width
  canvas.height = constrainedDimensions.height

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error(DEPTH_INFERENCE_ERROR_MESSAGE)
  }

  context.drawImage(
    image,
    0,
    0,
    constrainedDimensions.width,
    constrainedDimensions.height,
  )

  return canvas.toDataURL(DEPTH_PREVIEW_IMAGE_MIME_TYPE)
}

export const parseDepthEstimationOutput = (output: unknown): DepthMapData => {
  const singleOutput =
    Array.isArray(output) && output.length === 1 ? output[0] : output

  if (!hasDepthEstimationOutput(singleOutput)) {
    throw new Error(DEPTH_INFERENCE_ERROR_MESSAGE)
  }

  const { dims, data } = singleOutput.predicted_depth
  const [height, width] = dims.slice(-2)

  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new Error(DEPTH_INFERENCE_ERROR_MESSAGE)
  }

  const values = Float32Array.from(data)

  if (values.length !== width * height) {
    throw new Error(DEPTH_INFERENCE_ERROR_MESSAGE)
  }

  return {
    height,
    values,
    width,
  }
}

export const normalizeDepthValues = (
  values: ArrayLike<number>,
): Uint8ClampedArray => {
  const { max, min } = getNumericRange(values, DEPTH_INFERENCE_ERROR_MESSAGE)
  const range = max - min
  const normalizedValues = new Uint8ClampedArray(values.length)

  if (range === 0) {
    normalizedValues.fill(FLAT_DEPTH_PREVIEW_VALUE)
    return normalizedValues
  }

  for (let index = 0; index < values.length; index += 1) {
    normalizedValues[index] = Math.round(
      ((values[index] - min) / range) * FULL_DEPTH_RANGE,
    )
  }

  return normalizedValues
}

export const createDepthMapPreview = ({
  height,
  values,
  width,
}: DepthMapData) => {
  const normalizedValues = normalizeDepthValues(values)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error(DEPTH_INFERENCE_ERROR_MESSAGE)
  }

  const imageData = context.createImageData(width, height)

  for (let index = 0; index < normalizedValues.length; index += 1) {
    const normalizedValue = normalizedValues[index]
    const pixelOffset = index * PIXEL_CHANNEL_COUNT

    imageData.data[pixelOffset] = normalizedValue
    imageData.data[pixelOffset + 1] = normalizedValue
    imageData.data[pixelOffset + 2] = normalizedValue
    imageData.data[pixelOffset + 3] = FULL_DEPTH_RANGE
  }

  context.putImageData(imageData, 0, 0)

  return {
    height,
    url: canvas.toDataURL(DEPTH_PREVIEW_IMAGE_MIME_TYPE),
    width,
  }
}
