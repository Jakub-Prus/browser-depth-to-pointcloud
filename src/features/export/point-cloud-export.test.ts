import { vi } from 'vitest'

import { MAX_POINT_COUNT } from '../point-cloud/point-cloud'
import {
  EXPORT_ERROR_MESSAGES,
  MAX_EXPORT_POINTS,
  createPointCloudExportFilename,
  downloadPointCloudAsPly,
  getPointCloudExportError,
  serializePointCloudToPly,
} from './point-cloud-export'

const pointCloudFixture = {
  bounds: {
    center: [0, 0, 0] as [number, number, number],
    max: [1, 1, 1] as [number, number, number],
    min: [-1, -1, -1] as [number, number, number],
    radius: 1,
  },
  colors: Uint8Array.from([
    255, 0, 0,
    0, 255, 0,
  ]),
  height: 1,
  pointCount: 2,
  positions: Float32Array.from([
    1.25, 2.5, -3.75,
    -4.5, 5.25, -6,
  ]),
  width: 2,
}

describe('point cloud export', () => {
  it('serializes a valid ascii ply payload with positions and colors', () => {
    const ply = serializePointCloudToPly(pointCloudFixture)

    expect(ply).toContain('ply')
    expect(ply).toContain('format ascii 1.0')
    expect(ply).toContain('element vertex 2')
    expect(ply).toContain('property float x')
    expect(ply).toContain('property uchar blue')
    expect(ply).toContain('1.25 2.5 -3.75 255 0 0')
    expect(ply).toContain('-4.5 5.25 -6 0 255 0')
  })

  it('rejects empty exports before serialization', () => {
    expect(getPointCloudExportError(null)).toBe(EXPORT_ERROR_MESSAGES.empty)

    expect(() =>
      serializePointCloudToPly({
        ...pointCloudFixture,
        colors: new Uint8Array(),
        pointCount: 0,
        positions: new Float32Array(),
      }),
    ).toThrow(EXPORT_ERROR_MESSAGES.empty)
  })

  it('rejects exports that exceed the configured point cap', () => {
    expect(getPointCloudExportError(pointCloudFixture, 1)).toBe(
      EXPORT_ERROR_MESSAGES.oversized,
    )
  })

  it('defaults the export cap to the generation cap', () => {
    expect(MAX_EXPORT_POINTS).toBe(MAX_POINT_COUNT)
  })

  it('derives a stable ply filename from the uploaded source image', () => {
    expect(createPointCloudExportFilename('living-room.photo.final.JPG')).toBe(
      'living-room.photo.final-point-cloud.ply',
    )
    expect(createPointCloudExportFilename(null)).toBe(
      'browser-depth-point-cloud.ply',
    )
  })

  it('downloads the serialized payload through an object url', () => {
    const anchorClick = vi.fn()
    const anchorRemove = vi.fn()
    const appendChild = vi.fn()
    const createElement = vi.fn(() => ({
      click: anchorClick,
      download: '',
      href: '',
      remove: anchorRemove,
    }))
    const createObjectUrl = vi.fn(() => 'blob:point-cloud-export')
    const revokeObjectUrl = vi.fn()
    const documentRef = {
      body: {
        appendChild,
      },
      createElement,
    } as unknown as Document

    downloadPointCloudAsPly({
      createObjectUrl,
      documentRef,
      fileName: 'room-point-cloud.ply',
      pointCloud: pointCloudFixture,
      revokeObjectUrl,
    })

    expect(createElement).toHaveBeenCalledWith('a')
    expect(appendChild).toHaveBeenCalledTimes(1)
    expect(anchorClick).toHaveBeenCalledTimes(1)
    expect(anchorRemove).toHaveBeenCalledTimes(1)
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:point-cloud-export')
    expect(createObjectUrl).toHaveBeenCalledTimes(1)
  })
})
