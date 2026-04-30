# Technical Design (MVP)

## Architecture

1. UI layer (React + Vite)
2. Inference layer (Transformers.js on top of ONNX Runtime Web)
3. Geometry layer (depth map → point cloud conversion)
4. Rendering layer (Three.js / React Three Fiber)
5. Export layer (`.ply` first, `.glb` second)

## Data flow

1. User selects image or camera frame.
2. Image is constrained to a processing resolution constant (`DEFAULT_INPUT_MAX_SIZE = 1024` max side).
3. Depth inference runs on selected backend.
4. Depth tensor is normalized with min/max scaling into a grayscale display depth map.
5. Pixel + depth values are projected into 3D points with a pinhole camera model.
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

## UI direction

1. The interface should behave like a focused desktop tool, not an AI assistant or guided chat flow.
2. Primary actions should be visible immediately; secondary explanation should be hidden behind hover or tooltip patterns when possible.
3. Inline copy should stay short and functional.
4. Error states must remain explicit and actionable even if other explanatory text is minimized.
5. Layout should prioritize clarity, whitespace, and simple state changes over decorative or overly segmented panels.

## Backend strategy

1. Try WebGPU.
2. Fallback to WASM/WebGL backend.
3. Surface selected backend in UI for transparency.

## Runtime decision

1. Default stack: `@huggingface/transformers` with the `depth-estimation` pipeline.
2. Default MVP model: `Xenova/dpt-hybrid-midas`.
3. Rationale:
   - Transformers.js already exposes depth estimation as a browser pipeline.
   - WebGPU acceleration is enabled through the documented `device: 'webgpu'` option.
   - Non-WebGPU browsers can fall back to the default ONNX Runtime Web WASM path without a second model integration.

## Compatibility

- Initial support: latest Chrome and Edge desktop
- Progressive fallback for other browsers

## Error handling

- Unsupported file format
- Inference initialization failure
- Out-of-memory guard for oversized inputs
- Export failure with user-facing message
