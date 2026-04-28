# Browser Depth-to-Pointcloud Engine

Instant spatial preview from a single camera image.

## Current status

Slice 1 is implemented: the repository now contains the React + Vite + TypeScript app scaffold, the workflow shell UI, shared application state, and baseline unit tests.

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
- Ecommerce: visualize object/scene depth
- Inspection: understand spatial layout from photos
- 3D/Web: convert image/video into an interactive point-cloud scene

## MVP flow

`Image upload / Camera frame` → `Depth estimation model` → `Depth map` → `Point cloud` → `Three.js 3D viewer`

## Planned stack

- React + Vite
- Three.js + React Three Fiber
- Transformers.js and/or ONNX Runtime Web
- WebGPU backend when available, WebGL/WASM fallback

## Planning docs

- `docs/01-product-requirements.md`
- `docs/02-technical-design.md`
- `docs/03-mvp-milestones.md`
- `docs/04-test-strategy.md`
- `docs/05-backlog.md`
- `docs/06-codex-implementation-plan.md`
