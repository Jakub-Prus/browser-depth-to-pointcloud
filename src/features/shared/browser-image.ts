export const loadImageFromUrl = async (
  sourceImageUrl: string,
  errorMessage: string,
): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => {
      resolve(image)
    }

    image.onerror = () => {
      reject(new Error(errorMessage))
    }

    image.src = sourceImageUrl
  })
