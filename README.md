# Browser Depth-to-Pointcloud Engine

Instant spatial preview from a single camera image.

## Current status

Slices 1-7 are implemented: the repository now contains the React + Vite + TypeScript app scaffold, the upload and validation flow, backend-aware Transformers.js runtime startup, selectable depth models for A/B comparison, normalized depth-map preview generation, pinhole-projected point-cloud generation, an interactive Three.js viewer with automated tests, and guarded ASCII PLY export for generated point clouds.

## Implemented today

- Local PNG and JPEG upload with validation and size guards
- In-browser depth inference with runtime fallback behavior
- Selectable depth models for side-by-side model evaluation
- Depth map preview derived from normalized inference output
- Colorized point-cloud reconstruction from the uploaded image
- Interactive Three.js viewer with orbit, pan, and zoom
- ASCII PLY export for downstream inspection in 3D tooling
- Unit, component, and browser-level test coverage for core paths

## Getting started

```bash
pnpm install
pnpm dev
```

## Verification

```bash
pnpm lint
pnpm typecheck
pnpm test:run
pnpm build
pnpm test:e2e
```

## Business case

- Real estate: quick room depth preview
- Ecommerce: visualize object or scene depth from a hero image
- Inspection: understand spatial layout from photos
- 3D/Web: convert image or camera input into an interactive point-cloud scene

## MVP flow

`Image upload / Camera frame` -> `Depth estimation model` -> `Depth map` -> `Point cloud` -> `Three.js 3D viewer`

## Planned stack

- React + Vite
- Three.js + React Three Fiber
- Transformers.js and/or ONNX Runtime Web
- WebGPU backend when available, WebGL/WASM fallback

## Portfolio roadmap

The next set of work should make the project stronger both as a product demo and as a portfolio artifact:

1. Publish a public demo page with curated sample scenes.
2. Add reconstruction controls for depth exaggeration, point density, and field of view.
3. Add live camera capture mode for a more immediate interactive demo.
4. Improve point-cloud quality with original-image color sampling, lightweight depth cleanup, and adaptive sampling.
5. Add product-facing exports such as GLB or orbit-recording output.

Detailed planning for that roadmap lives in `docs/08-portfolio-roadmap.md`.

## Planning docs

- `docs/01-product-requirements.md`
- `docs/02-technical-design.md`
- `docs/03-mvp-milestones.md`
- `docs/04-test-strategy.md`
- `docs/05-backlog.md`
- `docs/06-codex-implementation-plan.md`
- `docs/07-point-cloud-improvements.md`
- `docs/08-portfolio-roadmap.md`
