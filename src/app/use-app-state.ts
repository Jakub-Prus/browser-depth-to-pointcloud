import { useContext } from 'react'

import { AppStateContext } from './app-state-context'

export const useAppState = () => {
  const value = useContext(AppStateContext)

  if (!value) {
    throw new Error('useAppState must be used within AppStateProvider')
  }

  return value
}
