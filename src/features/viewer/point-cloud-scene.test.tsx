import { render, waitFor } from '@testing-library/react'
import { forwardRef, useImperativeHandle } from 'react'
import { vi } from 'vitest'

const mockCamera = {
  far: 100,
  fov: 50,
  lookAt: vi.fn(),
  near: 0.01,
  position: {
    set: vi.fn(),
  },
  updateProjectionMatrix: vi.fn(),
}

const mockControls = {
  target: {
    set: vi.fn(),
  },
  update: vi.fn(),
}

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-canvas">{children}</div>
  ),
  useThree: () => ({
    camera: mockCamera,
  }),
}))

vi.mock('@react-three/drei', () => ({
  OrbitControls: forwardRef((_props, ref) => {
    useImperativeHandle(ref, () => mockControls)
    return <div data-testid="mock-orbit-controls" />
  }),
}))

import { PointCloudScene } from './point-cloud-scene'
import * as viewerCamera from './viewer-camera'

describe('PointCloudScene', () => {
  it('frames the camera on the first successful point-cloud render', async () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined)
    const frameCameraSpy = vi.spyOn(viewerCamera, 'framePerspectiveCamera')

    try {
      render(
        <PointCloudScene
          pointCloud={{
            bounds: {
              center: [0, 0, 0],
              max: [1, 1, 1],
              min: [-1, -1, -1],
              radius: 1,
            },
            colors: Uint8Array.from([255, 255, 255]),
            height: 1,
            pointCount: 1,
            positions: Float32Array.from([0, 0, 0]),
            width: 1,
          }}
        />,
      )

      await waitFor(() => {
        expect(frameCameraSpy).toHaveBeenCalledWith(
          mockCamera,
          mockControls,
          {
            center: [0, 0, 0],
            max: [1, 1, 1],
            min: [-1, -1, -1],
            radius: 1,
          },
        )
      })
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
