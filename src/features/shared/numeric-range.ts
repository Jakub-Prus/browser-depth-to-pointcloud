export interface NumericRange {
  max: number
  min: number
}

export const getNumericRange = (
  values: ArrayLike<number>,
  errorMessage: string,
): NumericRange => {
  if (values.length === 0) {
    throw new Error(errorMessage)
  }

  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY

  for (let index = 0; index < values.length; index += 1) {
    const value = values[index]

    if (!Number.isFinite(value)) {
      throw new Error(errorMessage)
    }

    min = Math.min(min, value)
    max = Math.max(max, value)
  }

  return {
    max,
    min,
  }
}
