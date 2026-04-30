import {
  DEFAULT_CAMERA_FOV_DEGREES,
  HALF_ROTATION_DEGREES,
} from '../../constants/camera'
import type { DepthMapData, ImageDimensions } from '../depth-map/depth-processing'
import { loadImageFromUrl } from '../shared/browser-image'
import { getNumericRange, type NumericRange } from '../shared/numeric-range'

const COLOR_CHANNEL_COUNT = 3
const PIXEL_CHANNEL_COUNT = 4
const MIN_POINT_STRIDE = 1
const DEFAULT_BOUNDING_RADIUS = 0.25
const MIN_PERCENTILE = 0
const MAX_PERCENTILE = 1
const DEFAULT_GEOMETRY_DEPTH_ANCHOR_PERCENTILE = 0.05

export const DEFAULT_POINT_STRIDE = 1
export const DEFAULT_DEPTH_SCALE = 1.5
export const MAX_POINT_COUNT = 200000
export const POINT_CLOUD_GENERATION_ERROR_MESSAGE =
  'Point-cloud generation failed. Retry with a new image.'

export type PointCloudVector = [number, number, number]

export interface PointCloudBounds {
  center: PointCloudVector
  max: PointCloudVector
  min: PointCloudVector
  radius: number
}

export interface PointCloudData {
  bounds: PointCloudBounds
  colors: Uint8Array
  height: number
  pointCount: number
  positions: Float32Array
  width: number
}

export interface PointCloudImageData {
  data: Uint8ClampedArray
  height: number
  width: number
}

export interface PointCloudOptions {
  depthScale?: number
  maxPoints?: number
  pointStride?: number
}

export interface PointProjectionInput extends ImageDimensions {
  cameraDepth: number
  column: number
  pointDepth: number
  row: number
}

interface GeometryDepthInput {
  depthScale: number
  nearestDepth: number
  rawDepth: number
}

interface GeometryDepthProjection {
  cameraDepth: number
  pointDepth: number
}

interface SampledDepthPixel {
  column: number
  rawDepth: number
  row: number
}

const createEmptyBounds = (): PointCloudBounds => ({
  center: [0, 0, 0],
  max: [Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY],
  min: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
  radius: DEFAULT_BOUNDING_RADIUS,
})

const getBoundedInteger = (
  value: number,
  fallbackValue: number,
  minimumValue: number,
): number => {
  if (!Number.isInteger(value) || value < minimumValue) {
    return fallbackValue
  }

  return value
}

export const getPointSampleStride = (
  dimensions: ImageDimensions,
  pointStride = DEFAULT_POINT_STRIDE,
  maxPoints = MAX_POINT_COUNT,
) => {
  const baseStride = getBoundedInteger(
    pointStride,
    DEFAULT_POINT_STRIDE,
    MIN_POINT_STRIDE,
  )
  const boundedMaxPoints = getBoundedInteger(maxPoints, MAX_POINT_COUNT, 1)
  const totalPixels = dimensions.width * dimensions.height
  const cappedStride = Math.ceil(Math.sqrt(totalPixels / boundedMaxPoints))

  return Math.max(baseStride, cappedStride, MIN_POINT_STRIDE)
}

const getProjectionFocalLength = (
  imageHeight: number,
  fovDegrees = DEFAULT_CAMERA_FOV_DEGREES,
) => {
  const fovRadians = (fovDegrees * Math.PI) / HALF_ROTATION_DEGREES

  return (imageHeight / 2) / Math.tan(fovRadians / 2)
}

export const projectDepthPixelToPoint = ({
  cameraDepth,
  column,
  height,
  pointDepth,
  row,
  width,
}: PointProjectionInput): PointCloudVector => {
  const focalLength = getProjectionFocalLength(height)
  const horizontalCenter = (width - 1) / 2
  const verticalCenter = (height - 1) / 2
  const x = ((column - horizontalCenter) * cameraDepth) / focalLength
  const y = ((verticalCenter - row) * cameraDepth) / focalLength

  return [x, y, pointDepth]
}

const getPercentileValue = (
  sortedValues: number[],
  percentile = DEFAULT_GEOMETRY_DEPTH_ANCHOR_PERCENTILE,
) => {
  const boundedPercentile = Math.min(
    MAX_PERCENTILE,
    Math.max(MIN_PERCENTILE, percentile),
  )

  if (sortedValues.length === 1) {
    return sortedValues[0]
  }

  const percentilePosition = (sortedValues.length - 1) * boundedPercentile
  const lowerIndex = Math.floor(percentilePosition)
  const upperIndex = Math.ceil(percentilePosition)

  if (lowerIndex === upperIndex) {
    return sortedValues[lowerIndex]
  }

  const interpolationWeight = percentilePosition - lowerIndex
  const lowerValue = sortedValues[lowerIndex]
  const upperValue = sortedValues[upperIndex]

  return lowerValue + (upperValue - lowerValue) * interpolationWeight
}

const getGeometryDepthAnchor = (
  sampledDepthPixels: SampledDepthPixel[],
  depthRange: NumericRange,
) => {
  if (depthRange.min === depthRange.max) {
    return depthRange.min
  }

  const sortedSampledDepths = sampledDepthPixels
    .map(({ rawDepth }) => rawDepth)
    .sort((leftDepth, rightDepth) => leftDepth - rightDepth)

  return getPercentileValue(sortedSampledDepths)
}

const createGeometryDepthProjection = ({
  depthScale,
  nearestDepth,
  rawDepth,
}: GeometryDepthInput): GeometryDepthProjection => {
  const geometryDepthOffset = Math.max(0, rawDepth - nearestDepth)
  const pointDepth = -geometryDepthOffset * depthScale

  return {
    cameraDepth: depthScale - pointDepth,
    pointDepth,
  }
}

export const samplePointColor = (
  imageData: PointCloudImageData,
  column: number,
  row: number,
): PointCloudVector => {
  const pixelOffset = (row * imageData.width + column) * PIXEL_CHANNEL_COUNT

  return [
    imageData.data[pixelOffset],
    imageData.data[pixelOffset + 1],
    imageData.data[pixelOffset + 2],
  ]
}

const finalizeBounds = (bounds: PointCloudBounds): PointCloudBounds => {
  if (!Number.isFinite(bounds.min[0])) {
    return createEmptyBounds()
  }

  const center: PointCloudVector = [
    (bounds.min[0] + bounds.max[0]) / 2,
    (bounds.min[1] + bounds.max[1]) / 2,
    (bounds.min[2] + bounds.max[2]) / 2,
  ]

  const radius = Math.max(
    DEFAULT_BOUNDING_RADIUS,
    Math.hypot(
      bounds.max[0] - center[0],
      bounds.max[1] - center[1],
      bounds.max[2] - center[2],
    ),
  )

  return {
    center,
    max: bounds.max,
    min: bounds.min,
    radius,
  }
}

const updateBounds = (bounds: PointCloudBounds, point: PointCloudVector) => {
  bounds.min[0] = Math.min(bounds.min[0], point[0])
  bounds.min[1] = Math.min(bounds.min[1], point[1])
  bounds.min[2] = Math.min(bounds.min[2], point[2])
  bounds.max[0] = Math.max(bounds.max[0], point[0])
  bounds.max[1] = Math.max(bounds.max[1], point[1])
  bounds.max[2] = Math.max(bounds.max[2], point[2])
}

export const createPointCloudSourceImageData = async (
  sourceImageUrl: string,
  dimensions: ImageDimensions,
): Promise<PointCloudImageData> => {
  const image = await loadImageFromUrl(
    sourceImageUrl,
    POINT_CLOUD_GENERATION_ERROR_MESSAGE,
  )
  const canvas = document.createElement('canvas')
  canvas.width = dimensions.width
  canvas.height = dimensions.height

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error(POINT_CLOUD_GENERATION_ERROR_MESSAGE)
  }

  context.drawImage(image, 0, 0, dimensions.width, dimensions.height)

  const { data } = context.getImageData(0, 0, dimensions.width, dimensions.height)

  return {
    data,
    height: dimensions.height,
    width: dimensions.width,
  }
}

export const createPointCloudData = (
  depthMap: DepthMapData,
  sourceImage: PointCloudImageData,
  {
    depthScale = DEFAULT_DEPTH_SCALE,
    maxPoints = MAX_POINT_COUNT,
    pointStride = DEFAULT_POINT_STRIDE,
  }: PointCloudOptions = {},
): PointCloudData => {
  const expectedPixelCount = depthMap.width * depthMap.height

  if (
    sourceImage.width !== depthMap.width ||
    sourceImage.height !== depthMap.height ||
    sourceImage.data.length !== expectedPixelCount * PIXEL_CHANNEL_COUNT
  ) {
    throw new Error(POINT_CLOUD_GENERATION_ERROR_MESSAGE)
  }

  const sampleStride = getPointSampleStride(
    {
      height: depthMap.height,
      width: depthMap.width,
    },
    pointStride,
    maxPoints,
  )
  const depthRange = getNumericRange(
    depthMap.values,
    POINT_CLOUD_GENERATION_ERROR_MESSAGE,
  )
  const sampledDepthPixels: SampledDepthPixel[] = []

  for (let row = 0; row < depthMap.height; row += sampleStride) {
    for (let column = 0; column < depthMap.width; column += sampleStride) {
      const depthIndex = row * depthMap.width + column

      sampledDepthPixels.push({
        column,
        rawDepth: depthMap.values[depthIndex],
        row,
      })
    }
  }

  const geometryDepthAnchor = getGeometryDepthAnchor(
    sampledDepthPixels,
    depthRange,
  )
  const sampledPoints: PointCloudVector[] = []
  const sampledColors: PointCloudVector[] = []
  const bounds = createEmptyBounds()

  sampledDepthPixels.forEach(({ column, rawDepth, row }) => {
    const depthProjection = createGeometryDepthProjection({
      depthScale,
      nearestDepth: geometryDepthAnchor,
      rawDepth,
    })
    const point = projectDepthPixelToPoint({
      cameraDepth: depthProjection.cameraDepth,
      column,
      height: depthMap.height,
      pointDepth: depthProjection.pointDepth,
      row,
      width: depthMap.width,
    })

    sampledPoints.push(point)
    sampledColors.push(samplePointColor(sourceImage, column, row))
    updateBounds(bounds, point)
  })

  const positions = new Float32Array(sampledPoints.length * COLOR_CHANNEL_COUNT)
  const colors = new Uint8Array(sampledColors.length * COLOR_CHANNEL_COUNT)

  sampledPoints.forEach((point, index) => {
    const bufferOffset = index * COLOR_CHANNEL_COUNT

    positions[bufferOffset] = point[0]
    positions[bufferOffset + 1] = point[1]
    positions[bufferOffset + 2] = point[2]
  })

  sampledColors.forEach((color, index) => {
    const bufferOffset = index * COLOR_CHANNEL_COUNT

    colors[bufferOffset] = color[0]
    colors[bufferOffset + 1] = color[1]
    colors[bufferOffset + 2] = color[2]
  })

  return {
    bounds: finalizeBounds(bounds),
    colors,
    height: depthMap.height,
    pointCount: sampledPoints.length,
    positions,
    width: depthMap.width,
  }
}
