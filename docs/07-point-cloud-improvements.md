# Point-Cloud Improvement Notes

## Purpose

Capture the next set of point-cloud quality improvements now that Depth Anything V2 is producing better depth than the original MiDaS baseline.

This document focuses on geometry quality first, then color fidelity, then rendering quality.

## Current status

The current point-cloud generation code lives in:

- `src/features/point-cloud/point-cloud.ts`
- `src/app/app-state-provider.tsx`
- `src/features/viewer/viewer-camera.ts`
- `src/constants/camera.ts`

Recently completed:

1. The old longest-side heuristic projection was replaced with a pinhole camera projection.
2. Projection and viewer framing now share the same named field-of-view constant.
3. Geometry now uses a dedicated raw-depth mapping instead of reusing preview-style min/max normalization.
4. Geometry anchoring now uses a sampled percentile depth anchor instead of a single near-depth outlier.
5. Projection math is covered by deterministic unit tests.

The current implementation now projects points with:

```ts
const focalLength = (imageHeight / 2) / Math.tan(fovRadians / 2)
const geometryDepthOffset = Math.max(0, rawDepth - depthAnchor)
const pointDepth = -geometryDepthOffset * depthScale
const cameraDepth = depthScale - pointDepth
const x = ((column - horizontalCenter) * cameraDepth) / focalLength
const y = ((verticalCenter - row) * cameraDepth) / focalLength
```

This is materially better than the previous flat screen-space heuristic, but it is still an approximation because the app does not have true camera intrinsics or metric depth.

## Remaining limitations

The main limitations today are:

1. The pinhole projection assumes a fixed field of view rather than image-specific intrinsics.
2. Geometry still uses an image-relative percentile anchor, so cross-image scale is still not metric.
3. Point colors are sampled from the resized inference image instead of the original upload.
4. The cloud includes noisy depth regions without filtering or masking.
5. Point density is capped conservatively and sampled uniformly.
6. Rendering uses raw points rather than more forgiving splat or surfel techniques.

## Priority 1: Improve geometry

### 1. Keep refining the pinhole reconstruction

Implemented:

- Use image center as the principal point.
- Estimate focal length from image height and a shared field-of-view constant.
- Keep reconstruction math isolated in `src/features/point-cloud/point-cloud.ts`.

Next steps:

1. Consider exposing field of view as a reconstruction control instead of relying only on the default constant.
2. Evaluate whether horizontal and vertical focal lengths should be modeled independently.
3. If camera metadata becomes available later, prefer real intrinsics over an assumed field of view.

Expected result:

- Better perspective shape across a wider range of scenes
- More believable room and object volume
- Less flattened poster appearance

### 2. Stop using preview-style normalization for geometry

Implemented:

- Keep preview normalization isolated to the depth preview image.
- Map point-cloud geometry from raw depth deltas instead of preview-style min/max normalization.
- Preserve depth spread differences between images with the same ordering but different raw ranges.
- Use a sampled percentile depth anchor so isolated near outliers do not dominate the reconstruction.

Next steps:

1. Validate the percentile anchor and raw-depth mapping across the MiDaS and Depth Anything model options.
2. Evaluate whether the anchor should become confidence-aware if the models expose that signal later.
3. If needed, add a more stable geometry remapping step without falling back to preview normalization.

Expected result:

- More stable depth structure between images
- Better separation between foreground and background

### 3. Add camera and depth controls

Add explicit reconstruction parameters instead of relying on fixed defaults:

- field of view
- depth scale or exaggeration
- near and far depth clipping

Expected result:

- Easier tuning for indoor vs outdoor images
- Better user control over point-cloud shape

## Priority 2: Improve source data quality

### 4. Sample color from the original uploaded image

Current flow generates the cloud from the inference-resolution image.

Preferred direction:

1. Generate depth at inference resolution.
2. Map point coordinates back to the original image.
3. Sample RGB from the original full-resolution upload.

Expected result:

- Sharper color detail
- Less soft or blurry point color

### 5. Add edge-aware depth filtering

Depth output often contains:

- speckle noise
- halos at object edges
- unstable flat regions

Preferred filtering options:

1. Small median filter as the minimal cleanup step.
2. Guided or joint bilateral filter using the source RGB image for better edge preservation.

Expected result:

- Cleaner geometry
- Fewer noisy floating points
- Better silhouette stability

### 6. Mask or reject low-quality depth regions

Some regions are poor candidates for a useful cloud:

- sky
- reflections
- transparent surfaces
- low-texture walls
- unstable depth discontinuities

Possible rules:

- reject extreme local depth gradients
- reject isolated outliers
- reject low-confidence regions if a confidence signal becomes available later

Expected result:

- Less visual noise
- Fewer obvious artifacts

## Priority 3: Improve density and rendering

### 7. Make point sampling adaptive instead of uniform

Current sampling is uniform and only constrained by `MAX_POINT_COUNT`.

Preferred direction:

- denser sampling around strong depth edges and high-detail image regions
- sparser sampling in flat areas

Expected result:

- More useful detail at the same point budget
- Better visual sharpness without a linear performance hit

### 8. Increase or tune the point budget

Current cap is conservative for browser safety.

Possible improvements:

- raise the cap on stronger devices
- expose point budget as a user control
- scale point budget by selected depth model and image size

Expected result:

- Higher fidelity on capable hardware

### 9. Improve rendering from raw points to splats or surfels

Raw point rendering is simple but unforgiving.

Preferred direction:

- larger depth-aware points
- circular splats
- surfel-style rendering
- eventual Gaussian splat style rendering if the stack evolves far enough

Expected result:

- Fuller-looking clouds
- Reduced dust-cloud appearance
- Better readability during orbit

## Suggested implementation order

1. Sample RGB from the original image instead of the inference image.
2. Add a lightweight depth cleanup filter.
3. Add user controls for field of view, depth scale, and point density.
4. Improve rendering from raw points to splat or surfel rendering.

## Suggested tests

When implementing these changes, add or expand tests for:

1. Projection math using deterministic camera parameters.
2. Coordinate mapping from depth resolution back to original image resolution.
3. Point rejection or masking rules.
4. Adaptive point sampling determinism.
5. Viewer stability when point counts increase.

## Notes for future slices

These improvements are compatible with the current architecture if geometry, filtering, and rendering stay separated:

- `src/features/depth-map/`
- `src/features/point-cloud/`
- `src/features/viewer/`

Do not couple preview normalization logic to point-cloud geometry going forward.
