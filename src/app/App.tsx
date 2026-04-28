import { AppShell } from './app-shell'
import { AppStateProvider } from './app-state-provider'

const App = () => (
  <AppStateProvider>
    <AppShell />
  </AppStateProvider>
)

export default App
