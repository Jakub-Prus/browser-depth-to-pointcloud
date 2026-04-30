# MVP Milestones

## Milestone 1 - Repo and app scaffold

- Initialize repo and Vite React app
- Add lint/test/typecheck scripts
- Set up basic folder structure

## Milestone 2 - Image pipeline

- Pre-slice UX simplification pass to reduce chatty UI and move non-critical guidance behind hover
- Upload image component
- Preview original image
- Input validation and size guards

## Milestone 3 - Depth inference

- Integrate first depth model
- Load model in browser
- Run inference with backend fallback
- Render depth map view

## Milestone 4 - Point cloud viewer

- Convert depth map to point positions
- Apply color from original image
- Render in R3F with orbit controls

## Milestone 5 - Export

- Export PLY (required)
- Optional GLB export if time allows

## Milestone 6 - Quality gate

- Unit tests for conversion and normalization
- Integration test for upload to render path
- Cross-browser smoke checks

## Definition of Done (MVP)

- All core features implemented
- Tests pass in CI
- Basic docs for setup and usage
- Demo-ready flow from upload to interactive 3D
