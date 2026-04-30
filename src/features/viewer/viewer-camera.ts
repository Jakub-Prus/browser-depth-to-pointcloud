import {
  DEFAULT_CAMERA_FOV_DEGREES,
  HALF_ROTATION_DEGREES,
} from '../../constants/camera'
import type { PointCloudBounds, PointCloudVector } from '../point-cloud/point-cloud'

const CAMERA_FRAME_MARGIN = 1.35
const MIN_CAMERA_DISTANCE = 1.25
const CAMERA_NEAR_DIVISOR = 10
const CAMERA_FAR_RADIUS_MULTIPLIER = 4
const MIN_CAMERA_NEAR = 0.01

export interface PerspectiveCameraLike {
  far: number
  fov?: number
  lookAt: (x: number, y: number, z: number) => void
  near: number
  position: {
    set: (x: number, y: number, z: number) => void
  }
  updateProjectionMatrix?: () => void
}

export interface OrbitControlsLike {
  target: {
    set: (x: number, y: number, z: number) => void
  }
  update: () => void
}

export interface CameraFrame {
  far: number
  near: number
  position: PointCloudVector
  target: PointCloudVector
}

const getCameraDistance = (
  radius: number,
  fov = DEFAULT_CAMERA_FOV_DEGREES,
) => {
  const boundedRadius = Math.max(radius, MIN_CAMERA_NEAR)
  const fovRadians = (fov * Math.PI) / HALF_ROTATION_DEGREES

  return Math.max(
    MIN_CAMERA_DISTANCE,
    (boundedRadius * CAMERA_FRAME_MARGIN) / Math.tan(fovRadians / 2),
  )
}

export const createCameraFrame = (
  bounds: PointCloudBounds,
  fov = DEFAULT_CAMERA_FOV_DEGREES,
): CameraFrame => {
  const distance = getCameraDistance(bounds.radius, fov)
  const target: PointCloudVector = [
    bounds.center[0],
    bounds.center[1],
    bounds.max[2],
  ]

  return {
    far: distance + bounds.radius * CAMERA_FAR_RADIUS_MULTIPLIER,
    near: Math.max(MIN_CAMERA_NEAR, distance / CAMERA_NEAR_DIVISOR),
    position: [target[0], target[1], target[2] + distance],
    target,
  }
}

export const framePerspectiveCamera = (
  camera: PerspectiveCameraLike,
  controls: OrbitControlsLike | null,
  bounds: PointCloudBounds,
) => {
  const frame = createCameraFrame(bounds, camera.fov)

  camera.position.set(...frame.position)
  camera.near = frame.near
  camera.far = frame.far
  camera.lookAt(...frame.target)
  camera.updateProjectionMatrix?.()

  if (controls) {
    controls.target.set(...frame.target)
    controls.update()
  }
}
