# Technical Design (MVP)

## Architecture

1. UI layer (React + Vite)
2. Inference layer (Transformers.js or ONNX Runtime Web)
3. Geometry layer (depth map → point cloud conversion)
4. Rendering layer (Three.js / React Three Fiber)
5. Export layer (`.ply` first, `.glb` second)

## Data flow

1. User selects image or camera frame.
2. Image is resized to processing resolution constant.
3. Depth inference runs on selected backend.
4. Depth tensor is normalized into display depth map.
5. Pixel + depth values are projected into 3D points.
6. Points are colored from source image.
7. Viewer renders point cloud and supports navigation.

## Key constants (no magic numbers)

- `DEFAULT_INPUT_MAX_SIZE`
- `DEFAULT_POINT_STRIDE`
- `DEFAULT_DEPTH_SCALE`
- `MIN_POINT_DENSITY`
- `MAX_POINT_DENSITY`
- `MAX_EXPORT_POINTS`

## Module plan

- `src/features/upload/` (image input)
- `src/features/inference/` (model loading + runtime backend)
- `src/features/depth-map/` (normalization + visualization)
- `src/features/point-cloud/` (projection + buffers)
- `src/features/viewer/` (R3F scene + controls)
- `src/features/export/` (PLY/GLB serializer)

## Backend strategy

1. Try WebGPU.
2. Fallback to WASM/WebGL backend.
3. Surface selected backend in UI for transparency.

## Compatibility

- Initial support: latest Chrome and Edge desktop
- Progressive fallback for other browsers

## Error handling

- Unsupported file format
- Inference initialization failure
- Out-of-memory guard for oversized inputs
- Export failure with user-facing message
