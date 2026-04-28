# Product Requirements (PRD)

## Document purpose

Define the MVP scope, user value, acceptance criteria, and delivery boundaries for Browser Depth-to-Pointcloud Engine.

This document is the source of truth for what the first usable version must do. Technical implementation details belong in `docs/02-technical-design.md`.

## Project summary

- Product name: Browser Depth-to-Pointcloud Engine
- One-line value: Turn a single image into an interactive depth preview and colorized 3D point cloud directly in the browser.
- Product type: Client-side web application
- Initial release target: Desktop Chrome and Edge on modern hardware

## Problem statement

Users can capture images easily, but extracting useful spatial understanding from a single photo is still slow, technical, and usually dependent on desktop tools or cloud processing.

For the MVP, the product should reduce that friction by allowing a user to:

1. Select an image locally.
2. Generate a depth map without sending the image to a backend.
3. Convert that depth output into a navigable point cloud.
4. Export the result for downstream experimentation.

## Goals

The MVP must:

1. Run depth estimation entirely in the browser for a single uploaded image.
2. Render a colorized 3D point cloud derived from the image and inferred depth.
3. Provide a workflow simple enough for a first-time user to complete without documentation.
4. Keep the experience responsive enough for interactive exploration on supported desktop devices.
5. Degrade gracefully when the preferred browser runtime or GPU path is unavailable.

## Non-goals

The MVP does not need to support:

1. Multi-view reconstruction or photogrammetry.
2. Metric-accurate scale recovery.
3. Persistent projects, accounts, or cloud storage.
4. Mobile browser optimization as a release requirement.
5. Video reconstruction beyond a possible single captured frame.
6. CAD-grade geometry, meshes, or scene understanding.
7. Batch processing of multiple images.

## Primary users

### 1. Real estate operator

Needs a fast spatial preview from a room photo without learning 3D tools.

### 2. Ecommerce or marketing creator

Wants a lightweight way to create a visually compelling depth-based 3D scene from a product or lifestyle image.

### 3. Field inspection or documentation user

Needs a quick approximation of scene depth to better understand layout and surface relationships.

### 4. WebGL / creative developer

Wants a browser-native reference implementation for converting a 2D image into a point-cloud experience.

## Core user journey

1. User opens the app.
2. User uploads a supported image.
3. App validates the file and shows the original image preview.
4. App loads the inference runtime and selected model.
5. App runs depth estimation in-browser.
6. App displays the generated depth map.
7. App converts the depth output into a colorized point cloud.
8. User explores the scene with orbit, pan, and zoom controls.
9. User exports the point cloud in at least one supported format.

## MVP scope

### In scope

1. Upload local PNG and JPEG images.
2. Validate file type and reject unsupported inputs.
3. Resize or constrain large images before inference using implementation constants.
4. Run a single-image depth model fully in-browser.
5. Prefer WebGPU when available.
6. Fallback to a supported non-WebGPU runtime when WebGPU is unavailable or initialization fails.
7. Display the original image and generated depth map.
8. Generate a colorized point cloud from the source image and depth output.
9. Render the point cloud in a 3D viewer with orbit controls.
10. Export the result in PLY format.
11. Show clear user-facing error states for unsupported browser/runtime/input failures.

### Explicitly out of scope for MVP

1. GLB export as a required deliverable.
2. Live camera mode.
3. User-adjustable density, depth exaggeration, or backend benchmark controls.
4. Scene editing tools.
5. Authentication, storage, or collaboration features.

## Feature requirements

### 1. Image input

- User can choose a local image file through the UI.
- Supported formats for MVP: `image/png`, `image/jpeg`.
- App must reject unsupported file types with a clear message.
- App must prevent obviously oversized inputs from crashing the page by applying size and resolution guards.

### 2. In-browser inference

- Depth inference must run client-side with no required backend request for core processing.
- The app must expose whether it is using the preferred runtime or a fallback runtime.
- If the preferred runtime cannot initialize, the app must automatically attempt fallback before showing failure.

### 3. Depth map visualization

- User can see the generated depth map after inference completes.
- Depth output must be normalized consistently for display.
- The visualization must preserve enough contrast for the user to understand foreground/background separation.

### 4. Point-cloud generation

- The app must project depth values into 3D points.
- Each point must retain color sampled from the source image.
- The output must be visually coherent enough that major scene structures remain recognizable.

### 5. 3D viewer

- User can orbit, pan, and zoom the point-cloud scene.
- Initial camera framing must show the full generated cloud without manual reset.
- Rendering must remain interactive for typical supported inputs on target devices.

### 6. Export

- User can export at least one point-cloud format in MVP.
- PLY is the required MVP export format.
- Exported output must contain point positions and vertex colors.

### 7. Error handling

- The app must handle:
  - unsupported file type
  - runtime initialization failure
  - inference failure
  - oversized input guard rejection
  - export failure
- Each error state must produce a user-visible message with a clear next action where possible.

## Functional acceptance criteria

The MVP is accepted when all of the following are true:

1. A user can upload a PNG or JPEG image and immediately see the source preview.
2. The app performs depth inference fully in-browser for supported inputs.
3. The app displays a depth map derived from the uploaded image.
4. The app converts the depth output into a colorized point cloud and renders it in 3D.
5. The user can orbit, pan, and zoom the 3D view.
6. The app exports a valid PLY file containing point and color data.
7. When WebGPU is unavailable or fails to initialize, the app attempts a fallback runtime and communicates the runtime in use.
8. Unsupported or invalid inputs fail gracefully without leaving the UI in a broken state.

## Non-functional requirements

### Performance

The MVP should target the following on a typical modern desktop browser:

1. Initial UI becomes interactive before model warmup completes.
2. After model/runtime is ready, a medium input image should process fast enough that the user perceives the workflow as interactive rather than batch/offline.
3. Point-cloud navigation should remain visually responsive during orbit on supported devices.

Exact numeric thresholds should be locked in once a baseline model and default input size are selected in technical design.

### Compatibility

1. Required support: latest desktop Chrome and Edge.
2. Nice-to-have support: other evergreen desktop browsers where dependencies permit.
3. WebGPU is preferred, but the product must not require WebGPU to function in MVP.

### Privacy

1. Core processing must happen locally in the browser.
2. The MVP should not require image upload to a remote service.

### Reliability

1. Failure states must be recoverable without a full page refresh where practical.
2. The app should avoid browser crashes from common misuse such as oversized image uploads.

## Success criteria

The MVP is successful if it demonstrates:

1. A complete demo path from image upload to interactive 3D point-cloud view.
2. Clear visual correspondence between the source image, the depth map, and the rendered point cloud.
3. Reliable fallback behavior across supported desktop environments.
4. A code and UX foundation that can later support camera input, tunable density, and richer export formats.

## Dependencies and assumptions

1. A browser-compatible single-image depth model is available with acceptable quality and size characteristics.
2. A runtime stack such as Transformers.js and/or ONNX Runtime Web can execute the chosen model in target browsers.
3. Three.js / React Three Fiber can render the default point budget interactively on target devices.
4. The first release can optimize for desktop only.

## Risks and mitigations

### 1. Model size and cold-start latency

Risk: The first run may feel slow due to model download and initialization.

Mitigation: Choose a smaller MVP model first, surface loading states clearly, and keep the UI interactive while assets load.

### 2. Browser memory pressure

Risk: High-resolution images may cause inference or rendering failures.

Mitigation: Apply explicit input-size guards, resize inputs before inference, and cap export/render point counts with named constants.

### 3. Runtime fragmentation

Risk: WebGPU support is inconsistent across devices and browsers.

Mitigation: Implement fallback runtime selection and show the active backend in the UI.

### 4. Visual quality mismatch

Risk: Monocular depth estimates may look plausible but not accurate enough for some users.

Mitigation: Frame the MVP as spatial preview, not measurement-grade reconstruction, and prioritize recognizability over metric precision.

## Out-of-scope backlog candidates

These are valid follow-up items but must not expand MVP scope implicitly:

1. Live camera capture mode
2. Depth exaggeration control
3. Point density / downsample controls
4. GLB export
5. Backend benchmark comparison panel
6. Sample gallery and preset scenes
7. Performance overlay

## Definition of done for the PRD

This PRD is complete when:

1. Scope is specific enough for technical design and test planning.
2. MVP requirements can be converted into implementation tasks without guessing core behavior.
3. Acceptance criteria are testable.
4. Non-goals clearly prevent scope creep.
