import { APP_SUBTITLE, APP_TITLE, STATUS_TITLES } from '../constants/app'
import { useAppState } from './use-app-state'
import { DepthPreviewPanel } from '../features/depth-map/depth-preview-panel'
import { StatusPanel } from '../features/status/status-panel'
import { UploadPanel } from '../features/upload/upload-panel'
import { ViewerPanel } from '../features/viewer/viewer-panel'

export const AppShell = () => {
  const {
    state: { processingStatus },
  } = useAppState()

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>{APP_TITLE}</h1>
          <p className="app-header__subtitle">{APP_SUBTITLE}</p>
        </div>
        <span className={`status-pill status-pill--${processingStatus}`}>
          {STATUS_TITLES[processingStatus]}
        </span>
      </header>

      <section aria-label="Application workspace" className="workspace-grid">
        <div className="workspace-grid__upload">
          <UploadPanel />
        </div>
        <StatusPanel />
        <DepthPreviewPanel />
        <ViewerPanel />
      </section>
    </main>
  )
}
