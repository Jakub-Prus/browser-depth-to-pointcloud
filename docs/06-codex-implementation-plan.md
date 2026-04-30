# Codex Implementation Plan

## Purpose

Translate the PRD, technical design, milestones, and test strategy into an execution plan Codex can follow to build the MVP incrementally and verify each slice before moving on.

This plan is implementation-focused. Product scope remains defined by `docs/01-product-requirements.md`.

## Recommended execution mode

Treat the overall project as a scoped initiative implemented in slices.

- Overall route: `intake -> repository-analysis -> design -> test-design -> implementation -> refactor -> duplication-guard -> QA -> docs -> final-review`
- Per-slice rule: run the same route for each milestone-sized slice, not only once at the end.
- Final rule: before declaring MVP complete, re-run `QA -> duplication-guard -> final-review`.

## Definition of done

The MVP is complete only when:

1. Every functional acceptance criterion in the PRD is satisfied.
2. The app runs fully client-side for the core upload-to-point-cloud flow.
3. WebGPU preference and fallback behavior both work.
4. PLY export is valid.
5. Unit, integration, and smoke coverage exist for the critical path.
6. Setup and usage docs are accurate.

## Working assumptions

Unless the user overrides them, Codex should assume:

1. Framework: React + Vite + TypeScript.
2. 3D stack: Three.js + React Three Fiber.
3. Test stack: Vitest + Testing Library for unit/component tests, Playwright for browser smoke/integration coverage.
4. Package manager: `pnpm`.
5. Browser target: latest desktop Chrome and Edge first.

If any assumption becomes wrong during setup, Codex should update this plan and the relevant design docs instead of silently diverging.

## Initial repository tasks

Before feature work, Codex should establish the project contract:

1. Scaffold the Vite React TypeScript app.
2. Add scripts for `dev`, `build`, `lint`, `typecheck`, `test`, `test:run`, and `test:e2e`.
3. Set up baseline tooling and CI-ready checks.
4. Create the planned feature folders from the technical design.
5. Add a constants module so limits are named rather than hard-coded.
6. Add a basic app shell with placeholder panels for source image, depth map, and viewer.

Exit criteria:

- App boots locally.
- `pnpm build`, `pnpm typecheck`, and unit tests pass.
- Folder structure matches the technical design.

## Implementation slices

## Slice 1: App scaffold and UX shell

Goal: Create the app foundation without model or 3D logic.

Build:

1. Layout for upload panel, status area, depth preview area, and 3D viewer container.
2. Shared app state for selected file, processing status, errors, and generated assets.
3. Reusable UI primitives for status, error, and empty states.

Tests:

1. App renders the initial empty state.
2. Error and loading states display correctly.
3. State transitions do not leave stale UI fragments behind.

Exit criteria:

- A user can load the app and understand the intended workflow.
- Core state model exists and is test-covered.

## Pre-Slice-2 UX simplification pass

Goal: Remove "standard AI app" behavior before real upload flow work starts.

Design direction:

1. Keep the screen calm and direct rather than chatty or tutorial-heavy.
2. Default to short labels, short status text, and obvious actions.
3. Put extra explanation behind hover, tooltip, or secondary affordance instead of inline paragraphs.
4. Show only the controls needed for the current step.
5. Prefer empty space, clear hierarchy, and predictable layout over decorative complexity.

Build:

1. Audit Slice 1 copy and remove any text that feels like narration rather than instruction.
2. Replace long empty-state blocks with short labels plus optional hover hints where context still matters.
3. Reduce visual noise in the hero and panel chrome so the upload action becomes the primary focal point.
4. Define a lightweight tooltip/help pattern to reuse in later slices for runtime, validation, and export hints.
5. Adjust panel states so loading, error, and idle variants are concise and do not repeat the same message in multiple places.

Tests:

1. App still exposes the primary action and panel structure after copy reduction.
2. Hover-only help does not hide critical error or recovery information.
3. State transitions remain clear when inline explanatory text is reduced.

Exit criteria:

- The app reads like a tool, not an assistant.
- Important guidance is present but mostly progressive, not always visible.
- Slice 2 can build on a simpler shell without reworking the interaction model again.

## Slice 2: Image input pipeline

Goal: Accept and validate local images safely.

Build:

1. Upload control for PNG and JPEG, with the upload action visually dominant on first load.
2. File validation for type and basic size/resolution guards.
3. Original image preview generation.
4. Reset/retry flow when validation fails.
5. Tooltip or hover hints only where they clarify limits, accepted formats, or recovery steps.

Tests:

1. Valid PNG and JPEG files are accepted.
2. Unsupported types are rejected with a clear message.
3. Oversized inputs trigger the guard path.
4. Reset clears prior preview and errors.

Exit criteria:

- User can upload a supported image and see the preview immediately.
- Invalid input failures are recoverable without page refresh.
- The upload flow stays simple and does not reintroduce dense explanatory UI.

## Slice 3: Inference runtime spike and adapter

Goal: Choose and integrate the first viable browser depth pipeline.

Build:

1. Evaluate candidate runtime/model pair and select the MVP default.
2. Create an inference adapter interface that hides library-specific details.
3. Implement preferred backend startup and fallback startup.
4. Surface active backend and runtime status in the UI.

Tests:

1. Runtime selection prefers WebGPU when available.
2. Runtime selection falls back when WebGPU is unavailable or startup fails.
3. Adapter failure returns a controlled error object rather than throwing into the UI.

Exit criteria:

- A depth model can initialize in-browser on target desktop browsers.
- Backend selection logic is isolated and testable.

Deliverable note:

If runtime/model tradeoffs require a decision record, update `docs/02-technical-design.md` with the chosen stack and rationale.

## Slice 4: Depth inference and visualization

Goal: Produce a usable depth output from the uploaded image.

Build:

1. Resize image to the chosen processing constraints.
2. Run inference against the selected image.
3. Normalize raw depth output for display.
4. Render the depth map view beside the source image.

Tests:

1. Normalization is stable for representative depth ranges.
2. Inference result parsing handles expected tensor shape.
3. Inference failure transitions to a visible, recoverable error state.

Exit criteria:

- A supported image produces a visible depth map.
- Output is stable enough for downstream point-cloud generation.

## Slice 5: Point-cloud generation

Goal: Convert depth output into renderable geometry.

Build:

1. Depth-to-point projection utility.
2. Color sampling from the original image.
3. Buffer generation for positions and colors.
4. Named constants for stride, scale, and point-count caps.

Tests:

1. Projection math returns consistent `x`, `y`, and `z` orientation.
2. Color sampling aligns with source image pixels.
3. Point downsampling and point caps behave deterministically.

Exit criteria:

- Generated cloud preserves recognizable scene structure.
- Geometry logic is isolated from rendering and thoroughly unit-tested.

## Slice 6: 3D viewer

Goal: Make the generated cloud explorable.

Build:

1. React Three Fiber scene setup.
2. Camera framing that shows the full cloud on load.
3. Orbit, pan, and zoom controls.
4. Empty/loading/error viewer states.

Tests:

1. Viewer mounts when point-cloud data exists.
2. Camera framing runs on first successful cloud load.
3. Viewer handles empty and failed data paths without crashes.

Exit criteria:

- User can explore the cloud interactively.
- Viewer behavior remains stable across state changes.

## Slice 7: Export

Goal: Produce a portable MVP artifact.

Build:

1. PLY serializer for positions and colors.
2. Export action in the UI.
3. Export guard for empty or oversized output conditions.

Tests:

1. PLY header and vertex payload format are valid.
2. Export output includes position and color fields.
3. Export action is disabled or guarded when no valid data exists.

Exit criteria:

- User can export a valid PLY file from a generated cloud.

## Slice 8: Hardening and release readiness

Goal: Close the gap between "works" and "ship-ready MVP".

Build:

1. End-to-end happy-path browser test from upload to rendered cloud.
2. Fallback-path integration coverage.
3. Performance and memory sanity checks on medium input images.
4. Final UX cleanup for loading, retry, and error messaging.
5. Setup and usage documentation.

Tests and verification:

1. Run `pnpm build`
2. Run `pnpm typecheck`
3. Run `pnpm test:run`
4. Run `pnpm test:e2e`
5. Perform manual smoke checks in Chrome and Edge

Exit criteria:

- Core flow is covered by automated tests.
- Browser fallback behavior is verified.
- Docs match the implemented workflow.

## Recommended file structure

Codex should follow the existing technical design and organize code roughly as:

- `src/app/`
- `src/components/`
- `src/features/upload/`
- `src/features/inference/`
- `src/features/depth-map/`
- `src/features/point-cloud/`
- `src/features/viewer/`
- `src/features/export/`
- `src/lib/`
- `src/constants/`
- `src/test/`

Codex should prefer extending existing modules rather than creating parallel utilities once the first slice lands.

## Test matrix summary

Critical automated coverage should include:

1. File validation and guard rails
2. Runtime selection and fallback behavior
3. Depth normalization
4. Point projection and color mapping
5. PLY serialization
6. Happy-path upload to render flow
7. Recovery from inference/runtime failure

## Risk checkpoints

Codex should pause and update design docs if any of these happen:

1. The chosen model is too large for acceptable cold-start behavior.
2. The preferred runtime does not provide a credible fallback path.
3. The point-cloud viewer becomes unusably slow at the target default point budget.
4. Export size or memory usage requires a lower cap than originally planned.

These are design-level issues, not implementation details, and should be documented when discovered.

## Codex operating rules for this project

For each slice, Codex should:

1. Search existing files first and reuse patterns.
2. Add or update tests before declaring the slice done.
3. Replace hard-coded thresholds with named constants.
4. Keep UI, inference, geometry, viewer, and export concerns separated.
5. Run the relevant verification commands before moving to the next slice.
6. Update docs when implementation changes scope, assumptions, or commands.
7. Avoid assistant-like or overly narrated UI copy unless it is required for recovery or safety.

## Suggested implementation order

If Codex is asked to start building immediately, use this order:

1. Scaffold app and tooling.
2. Build image upload and preview.
3. Select and integrate inference runtime.
4. Render depth map.
5. Generate point cloud.
6. Add 3D viewer controls.
7. Add PLY export.
8. Add end-to-end tests and polish.

## Completion checklist

Before calling the MVP complete, Codex must confirm:

1. PRD acceptance criteria are satisfied.
2. No duplicate utilities or parallel implementations remain.
3. No unexplained magic numbers remain in feature code.
4. Error states are visible and recoverable.
5. Browser fallback behavior was tested deliberately.
6. Export output was validated.
7. README and planning docs reflect the actual implementation.
