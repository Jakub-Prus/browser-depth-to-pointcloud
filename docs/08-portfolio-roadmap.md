# Portfolio Roadmap

## Purpose

Capture the next set of improvements that will make Browser Depth-to-Pointcloud Engine stronger as both a functional product demo and a recruiter-facing portfolio project.

This roadmap complements the MVP backlog. It focuses on features that improve:

1. real-world usefulness
2. demo quality
3. technical depth visible to reviewers
4. clarity of the project story on LinkedIn, GitHub, and a public demo page

## Positioning

The strongest portfolio story for this project is:

`Turn a single image into an interactive 3D point cloud directly in the browser, with on-device depth inference, runtime fallback behavior, and exportable output.`

That is a better headline than listing many loosely related features. New work should reinforce that story.

## Near-term roadmap

### 1. Public demo page with curated sample scenes

Why it matters:

- Most recruiters will not clone and run the repository.
- A fast public demo makes the project understandable in seconds.
- Curated examples reduce the chance of weak first impressions from poor source images.

Expected deliverables:

- deployed app
- 4-6 sample scenes that consistently produce recognizable point clouds
- short demo GIF or video for README and LinkedIn

Good sample categories:

- indoor room
- product close-up
- desk or studio scene
- hallway or corridor
- outdoor facade
- person or statue portrait scene

### 2. Reconstruction controls

Why it matters:

- Recruiters can see this is a tool, not a fixed output demo.
- Different image categories need different reconstruction settings.
- The controls expose the geometry assumptions already present in the code.

Recommended controls:

- depth exaggeration
- point density or point budget
- field of view
- optional near/far clipping

Success criteria:

- changing controls updates the point cloud without breaking viewer stability
- settings are resettable to named defaults
- controls are understandable without extra documentation

### 3. Live camera mode

Why it matters:

- It makes the demo feel immediate and interactive.
- It shows browser media-device integration in addition to ML and graphics work.
- It creates a stronger short-form social demo for LinkedIn posts.

Recommended scope:

- capture one frame from camera input
- reuse the existing image-processing pipeline after capture
- keep continuous video reconstruction out of scope unless performance clearly supports it

### 4. Point-cloud quality upgrades

Why it matters:

- Quality issues are the fastest way for technical reviewers to dismiss a reconstruction demo.
- Better geometry and color make every other feature look stronger.

Priority improvements:

1. Sample RGB from the original uploaded image instead of the inference-resolution image.
2. Add lightweight depth cleanup such as a small median or edge-aware filter.
3. Add adaptive sampling so detail is concentrated around high-information regions.

Related design notes already exist in `docs/07-point-cloud-improvements.md`.

### 5. Product-facing export improvements

Why it matters:

- PLY is useful for technical validation, but GLB is easier to demonstrate in common 3D tools.
- Lightweight recording output makes the project easier to share in public posts.

Recommended next export candidates:

- GLB export
- orbit recording to GIF or short video

## Secondary roadmap

### Backend benchmark panel

Why it matters:

- It shows performance awareness instead of only feature work.
- It makes runtime fallback behavior visible and measurable.

Recommended metrics:

- active backend
- model load time
- inference time
- point-cloud generation time

### Side-by-side comparison layouts

Why it matters:

- Reviewers can understand the pipeline faster when outputs are visible together.
- It strengthens the project's educational and technical-demo value.

Recommended comparison layouts:

- original image vs depth map vs point cloud
- model A vs model B depth output
- model A vs model B reconstructed point cloud

### Performance overlay

Why it matters:

- It signals practical browser graphics engineering.
- It helps guide safe increases to point budgets and viewer quality.

Recommended metrics:

- FPS
- frame time
- rendered point count
- selected sampling stride

## Suggested build order

Build the next phase in this order:

1. public demo page with curated sample scenes
2. reconstruction controls for depth exaggeration, point density, and field of view
3. live camera capture mode
4. point-cloud quality upgrades from `docs/07-point-cloud-improvements.md`
5. GLB export or orbit-recording output
6. backend benchmark panel
7. richer side-by-side comparison layouts

## LinkedIn and recruiter angle

If this project is used as a portfolio piece, the public description should emphasize:

- in-browser ML inference
- depth-to-geometry reconstruction
- Three.js visualization
- runtime fallback engineering
- exportable 3D output
- clear limitations: spatial preview, not metric reconstruction

That framing makes the work look deliberate and technically honest.
