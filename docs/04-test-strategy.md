# Test Strategy

## Scope

Prioritize logic-heavy units first, then one end-to-end browser path for confidence.

## Unit tests

1. Depth normalization correctness
2. Point projection math (`x, y, z`)
3. Point density/downsample behavior
4. Export serializer format validity
5. Input validation and error states

## Integration tests

1. Upload image → inference returns depth → viewer mounts cloud
2. Backend fallback path (WebGPU unavailable)
3. Export action creates file payload

## Manual QA checklist

1. Load medium image (~1–2 MP) and confirm interactive FPS
2. Verify orbit/pan/zoom behavior
3. Compare depth exaggeration effects
4. Confirm colorized point cloud alignment with source image

## Regression focus

- Prevent broken point orientation
- Prevent inverted depth scale
- Prevent export corruption
- Prevent backend selection regressions
