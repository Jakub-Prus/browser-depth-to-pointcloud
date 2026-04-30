import type { SelectedFileSummary } from '../../app/app-state'

const BYTES_PER_MEGABYTE = 1024 * 1024
const PIXELS_PER_MEGAPIXEL = 1_000_000
const MAX_IMAGE_FILE_SIZE_MEGABYTES = 10
const MAX_IMAGE_DIMENSION = 8_192

export const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png'] as const
export const ACCEPTED_IMAGE_EXTENSIONS = ['.jpeg', '.jpg', '.png'] as const
export const IMAGE_INPUT_ACCEPT = ACCEPTED_IMAGE_EXTENSIONS.join(',')
export const MAX_IMAGE_FILE_SIZE_BYTES = MAX_IMAGE_FILE_SIZE_MEGABYTES * BYTES_PER_MEGABYTE
export const MAX_IMAGE_WIDTH = MAX_IMAGE_DIMENSION
export const MAX_IMAGE_HEIGHT = MAX_IMAGE_DIMENSION
export const MAX_IMAGE_PIXELS = 24_000_000
export const IMAGE_CAPABILITY_LABELS = [
  'PNG/JPEG',
  `Max ${MAX_IMAGE_FILE_SIZE_MEGABYTES} MB`,
  'Local only',
] as const
export const IMAGE_RECOVERY_MESSAGE = 'Choose another PNG or JPEG to continue.'

export const IMAGE_VALIDATION_MESSAGES = {
  decodeFailed: 'The selected file could not be read as an image. Choose a PNG or JPEG.',
  invalidType: 'Only PNG and JPEG images are supported.',
  oversizedFile: `Choose an image smaller than ${MAX_IMAGE_FILE_SIZE_MEGABYTES} MB.`,
  oversizedResolution:
    `Choose an image within ${MAX_IMAGE_WIDTH} x ${MAX_IMAGE_HEIGHT} and under ${MAX_IMAGE_PIXELS / PIXELS_PER_MEGAPIXEL} megapixels.`,
} as const

interface ImageDimensions {
  height: number
  width: number
}

interface PreparedImageSelectionSuccess {
  fileSummary: SelectedFileSummary
  previewUrl: string
  status: 'success'
}

interface PreparedImageSelectionError {
  message: string
  status: 'error'
}

export type PreparedImageSelection =
  | PreparedImageSelectionError
  | PreparedImageSelectionSuccess

export const isSupportedImageFile = (file: File) => {
  if (ACCEPTED_IMAGE_MIME_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_MIME_TYPES)[number])) {
    return true
  }

  const normalizedName = file.name.toLowerCase()

  return ACCEPTED_IMAGE_EXTENSIONS.some((extension) =>
    normalizedName.endsWith(extension),
  )
}

export const validateImageFile = (
  file: File,
  dimensions: ImageDimensions,
): string | null => {
  if (!isSupportedImageFile(file)) {
    return IMAGE_VALIDATION_MESSAGES.invalidType
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return IMAGE_VALIDATION_MESSAGES.oversizedFile
  }

  if (
    dimensions.width > MAX_IMAGE_WIDTH ||
    dimensions.height > MAX_IMAGE_HEIGHT ||
    dimensions.width * dimensions.height > MAX_IMAGE_PIXELS
  ) {
    return IMAGE_VALIDATION_MESSAGES.oversizedResolution
  }

  return null
}

const readImageDimensions = async (previewUrl: string): Promise<ImageDimensions> =>
  new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => {
      resolve({
        height: image.naturalHeight,
        width: image.naturalWidth,
      })
    }

    image.onerror = () => {
      reject(new Error(IMAGE_VALIDATION_MESSAGES.decodeFailed))
    }

    image.src = previewUrl
  })

export const prepareImageSelection = async (
  file: File,
): Promise<PreparedImageSelection> => {
  if (!isSupportedImageFile(file)) {
    return {
      message: IMAGE_VALIDATION_MESSAGES.invalidType,
      status: 'error',
    }
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      message: IMAGE_VALIDATION_MESSAGES.oversizedFile,
      status: 'error',
    }
  }

  const previewUrl = URL.createObjectURL(file)

  try {
    const dimensions = await readImageDimensions(previewUrl)
    const validationMessage = validateImageFile(file, dimensions)

    if (validationMessage) {
      URL.revokeObjectURL(previewUrl)

      return {
        message: validationMessage,
        status: 'error',
      }
    }

    return {
      fileSummary: {
        height: dimensions.height,
        name: file.name,
        sizeInBytes: file.size,
        type: file.type,
        width: dimensions.width,
      },
      previewUrl,
      status: 'success',
    }
  } catch {
    URL.revokeObjectURL(previewUrl)

    return {
      message: IMAGE_VALIDATION_MESSAGES.decodeFailed,
      status: 'error',
    }
  }
}
