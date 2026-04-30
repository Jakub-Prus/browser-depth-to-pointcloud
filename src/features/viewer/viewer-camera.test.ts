import { createCameraFrame } from './viewer-camera'

describe('viewer camera framing', () => {
  it('starts from the front side of the cloud while honoring the configured field of view', () => {
    const frame = createCameraFrame({
      center: [0, 0, 0],
      max: [1, 1, 1],
      min: [-1, -1, -1],
      radius: 1,
    })

    expect(frame.position).toEqual([0, 0, 3.8950843426879045])
    expect(frame.target).toEqual([0, 0, 1])
    expect(frame.near).toBeCloseTo(0.28950843426879047, 6)
    expect(frame.far).toBeCloseTo(6.8950843426879045, 6)
  })

  it('keeps depth-skewed clouds front-biased instead of targeting the depth center', () => {
    const frame = createCameraFrame({
      center: [0, 0, -3],
      max: [2, 1, 0],
      min: [-2, -1, -6],
      radius: 3,
    })

    expect(frame.target).toEqual([0, 0, 0])
    expect(frame.position[2]).toBeGreaterThan(0)
  })
})
