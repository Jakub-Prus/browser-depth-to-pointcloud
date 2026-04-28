import {
  type PropsWithChildren,
  useReducer,
} from 'react'

import {
  appStateReducer,
  createInitialAppState,
  type AppState,
} from './app-state'
import { AppStateContext } from './app-state-context'

export const AppStateProvider = ({
  children,
  initialState,
}: PropsWithChildren<{ initialState?: AppState }>) => {
  const [state, dispatch] = useReducer(
    appStateReducer,
    initialState ?? createInitialAppState(),
  )

  return (
    <AppStateContext.Provider value={{ state, dispatch }}>
      {children}
    </AppStateContext.Provider>
  )
}
