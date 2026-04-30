import {
  DEPTH_INFERENCE_ERROR_MESSAGE,
  getConstrainedImageDimensions,
  normalizeDepthValues,
  parseDepthEstimationOutput,
} from './depth-processing'

describe('depth processing', () => {
  it('keeps aspect ratio when constraining inference dimensions', () => {
    expect(
      getConstrainedImageDimensions({ height: 900, width: 1600 }, 1024),
    ).toEqual({
      height: 576,
      width: 1024,
    })
  })

  it('normalizes representative depth ranges into preview-safe bytes', () => {
    expect(normalizeDepthValues(Float32Array.from([2, 4, 6, 8]))).toEqual(
      Uint8ClampedArray.from([0, 85, 170, 255]),
    )
  })

  it('parses a single-image depth-estimation tensor', () => {
    expect(
      parseDepthEstimationOutput({
        predicted_depth: {
          data: Float32Array.from([1, 2, 3, 4]),
          dims: [2, 2],
        },
      }),
    ).toEqual({
      height: 2,
      values: Float32Array.from([1, 2, 3, 4]),
      width: 2,
    })
  })

  it('rejects invalid depth output shapes with a controlled error', () => {
    expect(() =>
      parseDepthEstimationOutput({
        predicted_depth: {
          data: Float32Array.from([1, 2, 3]),
          dims: [2, 2],
        },
      }),
    ).toThrow(DEPTH_INFERENCE_ERROR_MESSAGE)
  })
})
