import {
  IMAGE_VALIDATION_MESSAGES,
  MAX_IMAGE_FILE_SIZE_BYTES,
  MAX_IMAGE_HEIGHT,
  MAX_IMAGE_PIXELS,
  MAX_IMAGE_WIDTH,
  isSupportedImageFile,
  validateImageFile,
} from './image-file'

const createFile = (name: string, type: string, size: number) =>
  new File([new Uint8Array(size)], name, { type })

describe('image file validation', () => {
  it('accepts png and jpeg inputs', () => {
    expect(isSupportedImageFile(createFile('room.png', 'image/png', 128))).toBe(true)
    expect(isSupportedImageFile(createFile('room.jpg', 'image/jpeg', 128))).toBe(true)
  })

  it('rejects unsupported file types', () => {
    const message = validateImageFile(createFile('notes.gif', 'image/gif', 128), {
      height: 512,
      width: 512,
    })

    expect(message).toBe(IMAGE_VALIDATION_MESSAGES.invalidType)
  })

  it('rejects oversized files', () => {
    const message = validateImageFile(
      createFile('large.png', 'image/png', MAX_IMAGE_FILE_SIZE_BYTES + 1),
      {
        height: 512,
        width: 512,
      },
    )

    expect(message).toBe(IMAGE_VALIDATION_MESSAGES.oversizedFile)
  })

  it('rejects oversized resolutions', () => {
    expect(
      validateImageFile(createFile('wide.png', 'image/png', 128), {
        height: 512,
        width: MAX_IMAGE_WIDTH + 1,
      }),
    ).toBe(IMAGE_VALIDATION_MESSAGES.oversizedResolution)

    expect(
      validateImageFile(createFile('tall.png', 'image/png', 128), {
        height: MAX_IMAGE_HEIGHT + 1,
        width: 512,
      }),
    ).toBe(IMAGE_VALIDATION_MESSAGES.oversizedResolution)

    expect(
      validateImageFile(createFile('dense.png', 'image/png', 128), {
        height: 4_000,
        width: Math.floor(MAX_IMAGE_PIXELS / 4_000) + 1,
      }),
    ).toBe(IMAGE_VALIDATION_MESSAGES.oversizedResolution)
  })
})
