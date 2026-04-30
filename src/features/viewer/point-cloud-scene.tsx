import { OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'

import { DEFAULT_CAMERA_FOV_DEGREES } from '../../constants/camera'
import type { PointCloudBounds, PointCloudData } from '../point-cloud/point-cloud'
import {
  framePerspectiveCamera,
  type OrbitControlsLike,
  type PerspectiveCameraLike,
} from './viewer-camera'

const VIEWER_BACKGROUND_COLOR = '#f7f3ec'
const VIEWER_CAMERA_POSITION: [number, number, number] = [0, 0, 2]
const VIEWER_CAMERA_NEAR = 0.01
const VIEWER_CAMERA_FAR = 100
const VIEWER_DEVICE_PIXEL_RATIO: [number, number] = [1, 2]
const VIEWER_POINT_SIZE = 0.025
const VIEWER_AMBIENT_LIGHT_INTENSITY = 0.85
const POINT_ATTRIBUTE_SIZE = 3

const CameraFramer = ({
  bounds,
  controlsRef,
}: {
  bounds: PointCloudBounds
  controlsRef: React.RefObject<OrbitControlsLike | null>
}) => {
  const { camera } = useThree()

  useEffect(() => {
    framePerspectiveCamera(
      camera as PerspectiveCameraLike,
      controlsRef.current,
      bounds,
    )
  }, [bounds, camera, controlsRef])

  return null
}

export const PointCloudScene = ({ pointCloud }: { pointCloud: PointCloudData }) => {
  const controlsRef = useRef<OrbitControlsLike | null>(null)

  return (
    <div className="viewer-canvas" data-testid="point-cloud-viewer">
      <Canvas
        camera={{
          far: VIEWER_CAMERA_FAR,
          fov: DEFAULT_CAMERA_FOV_DEGREES,
          near: VIEWER_CAMERA_NEAR,
          position: VIEWER_CAMERA_POSITION,
        }}
        dpr={VIEWER_DEVICE_PIXEL_RATIO}
      >
        <color attach="background" args={[VIEWER_BACKGROUND_COLOR]} />
        <ambientLight intensity={VIEWER_AMBIENT_LIGHT_INTENSITY} />
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[pointCloud.positions, POINT_ATTRIBUTE_SIZE]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[pointCloud.colors, POINT_ATTRIBUTE_SIZE, true]}
            />
          </bufferGeometry>
          <pointsMaterial size={VIEWER_POINT_SIZE} sizeAttenuation vertexColors />
        </points>
        <CameraFramer bounds={pointCloud.bounds} controlsRef={controlsRef} />
        <OrbitControls
          enableDamping={false}
          enablePan
          enableRotate
          enableZoom
          ref={controlsRef as never}
        />
      </Canvas>
    </div>
  )
}
