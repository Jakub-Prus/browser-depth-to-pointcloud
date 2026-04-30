import {
  createPointCloudData,
  getPointSampleStride,
  projectDepthPixelToPoint,
} from './point-cloud'

describe('point cloud generation', () => {
  it('projects depth through a pinhole camera with consistent orientation', () => {
    const topLeftNearPoint = projectDepthPixelToPoint({
      cameraDepth: 2,
      column: 0,
      height: 2,
      pointDepth: 0,
      row: 0,
      width: 4,
    })

    expect(topLeftNearPoint[0]).toBeCloseTo(-1.3989229744649958, 6)
    expect(topLeftNearPoint[1]).toBeCloseTo(0.4663076581549986, 6)
    expect(topLeftNearPoint[2]).toBe(0)

    const bottomRightFarPoint = projectDepthPixelToPoint({
      cameraDepth: 4,
      column: 3,
      height: 2,
      pointDepth: -2,
      row: 1,
      width: 4,
    })

    expect(bottomRightFarPoint[0]).toBeCloseTo(2.7978459489299916, 6)
    expect(bottomRightFarPoint[1]).toBeCloseTo(-0.9326153163099972, 6)
    expect(bottomRightFarPoint[2]).toBe(-2)
  })

  it('scales off-axis positions with camera depth', () => {
    const nearPoint = projectDepthPixelToPoint({
      cameraDepth: 1,
      column: 0,
      height: 2,
      pointDepth: 0,
      row: 0,
      width: 4,
    })
    const farPoint = projectDepthPixelToPoint({
      cameraDepth: 3,
      column: 0,
      height: 2,
      pointDepth: -2,
      row: 0,
      width: 4,
    })

    expect(Math.abs(farPoint[0])).toBeGreaterThan(Math.abs(nearPoint[0]))
    expect(Math.abs(farPoint[1])).toBeGreaterThan(Math.abs(nearPoint[1]))
    expect(nearPoint[2]).toBeGreaterThan(farPoint[2])
  })

  it('uses raw depth spread instead of collapsing geometry to per-image min-max bounds', () => {
    const narrowDepthCloud = createPointCloudData(
      {
        height: 1,
        values: Float32Array.from([10, 11]),
        width: 2,
      },
      {
        data: Uint8ClampedArray.from([
          255, 0, 0, 255,
          0, 255, 0, 255,
        ]),
        height: 1,
        width: 2,
      },
      {
        depthScale: 2,
      },
    )
    const wideDepthCloud = createPointCloudData(
      {
        height: 1,
        values: Float32Array.from([10, 20]),
        width: 2,
      },
      {
        data: Uint8ClampedArray.from([
          255, 0, 0, 255,
          0, 255, 0, 255,
        ]),
        height: 1,
        width: 2,
      },
      {
        depthScale: 2,
      },
    )

    expect(wideDepthCloud.positions[3]).toBeGreaterThan(
      narrowDepthCloud.positions[3],
    )
    expect(wideDepthCloud.positions[5]).toBeLessThan(
      narrowDepthCloud.positions[5],
    )
  })

  it('anchors geometry against sampled depth percentiles instead of a single near outlier', () => {
    const outlierDepthCloud = createPointCloudData(
      {
        height: 1,
        values: Float32Array.from([1, ...Array.from({ length: 19 }, () => 10)]),
        width: 20,
      },
      {
        data: Uint8ClampedArray.from(
          Array.from({ length: 20 }, () => [255, 255, 255, 255]).flat(),
        ),
        height: 1,
        width: 20,
      },
      {
        depthScale: 2,
      },
    )

    expect(outlierDepthCloud.positions[5]).toBeGreaterThan(-2)
    expect(outlierDepthCloud.positions[5]).toBeLessThan(0)
  })

  it('samples source colors from the matching image pixels', () => {
    const pointCloud = createPointCloudData(
      {
        height: 2,
        values: Float32Array.from([1, 1, 1, 1]),
        width: 2,
      },
      {
        data: Uint8ClampedArray.from([
          255, 0, 0, 255,
          0, 255, 0, 255,
          0, 0, 255, 255,
          255, 255, 0, 255,
        ]),
        height: 2,
        width: 2,
      },
    )

    expect(Array.from(pointCloud.colors)).toEqual([
      255, 0, 0,
      0, 255, 0,
      0, 0, 255,
      255, 255, 0,
    ])
  })

  it('raises the sample stride deterministically to honor point caps', () => {
    expect(getPointSampleStride({ height: 4, width: 4 }, 1, 4)).toBe(2)

    const pointCloud = createPointCloudData(
      {
        height: 4,
        values: Float32Array.from({ length: 16 }, (_, index) => index + 1),
        width: 4,
      },
      {
        data: Uint8ClampedArray.from(
          Array.from({ length: 16 }, (_, index) => [
            index,
            index + 1,
            index + 2,
            255,
          ]).flat(),
        ),
        height: 4,
        width: 4,
      },
      {
        maxPoints: 4,
        pointStride: 1,
      },
    )

    expect(pointCloud.pointCount).toBe(4)
    expect(Array.from(pointCloud.colors)).toEqual([
      0, 1, 2,
      2, 3, 4,
      8, 9, 10,
      10, 11, 12,
    ])
  })
})
