import { render, screen } from '@testing-library/react'

import { AppShell } from './app-shell'
import { type AppState, createInitialAppState } from './app-state'
import { AppStateProvider } from './app-state-provider'

const renderAppShell = (initialState?: AppState) =>
  render(
    <AppStateProvider initialState={initialState}>
      <AppShell />
    </AppStateProvider>,
  )

describe('AppShell', () => {
  it('renders the initial empty workflow state', () => {
    renderAppShell()

    expect(
      screen.getByRole('heading', { name: 'Browser Depth-to-Pointcloud Engine' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Source image' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Workflow status' })).toBeInTheDocument()
    expect(screen.getByText('Upload controls pending')).toBeInTheDocument()
    expect(screen.getByText('Viewer idle')).toBeInTheDocument()
    expect(screen.getByText('Ready for image input')).toBeInTheDocument()
  })

  it('shows loading state without stale error messaging', () => {
    const loadingState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'loading',
      runtimeLabel: 'Bootstrapping runtime',
    }

    renderAppShell(loadingState)

    expect(screen.getByText('Preparing workflow')).toBeInTheDocument()
    expect(screen.queryByText('Action required')).not.toBeInTheDocument()
    expect(screen.getByText('Bootstrapping runtime')).toBeInTheDocument()
  })

  it('shows the error state and keeps the message recoverable', () => {
    const errorState: AppState = {
      ...createInitialAppState(),
      processingStatus: 'error',
      errorMessage: 'Runtime initialization failed. Retry with a new image.',
    }

    renderAppShell(errorState)

    expect(screen.getByText('Action required')).toBeInTheDocument()
    expect(
      screen.getByText('Runtime initialization failed. Retry with a new image.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Preparing workflow')).not.toBeInTheDocument()
  })
})
