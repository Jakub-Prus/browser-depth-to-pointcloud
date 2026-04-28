import { APP_TITLE, WORKFLOW_STEPS } from '../constants/app'
import { useAppState } from './use-app-state'
import { DepthPreviewPanel } from '../features/depth-map/depth-preview-panel'
import { StatusPanel } from '../features/status/status-panel'
import { UploadPanel } from '../features/upload/upload-panel'
import { ViewerPanel } from '../features/viewer/viewer-panel'

export const AppShell = () => {
  const {
    state: { assets, processingStatus },
  } = useAppState()

  const workflowSummary = [
    assets.sourceImageUrl ? 'source preview' : null,
    assets.depthMapUrl ? 'depth preview' : null,
    assets.pointCloudPointCount ? 'point cloud' : null,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <main className="app-shell">
      <section className="hero-banner">
        <div>
          <p className="hero-banner__eyebrow">Slice 1 foundation</p>
          <h1>{APP_TITLE}</h1>
          <p className="hero-banner__body">
            A browser-native workflow for turning a single image into a depth
            preview and an interactive point cloud.
          </p>
        </div>
        <div className="hero-banner__status-card">
          <p className="hero-banner__status-label">Current state</p>
          <p className="hero-banner__status-value">{processingStatus}</p>
          <p className="hero-banner__status-detail">
            {workflowSummary || 'No generated assets yet'}
          </p>
        </div>
      </section>

      <section aria-labelledby="workflow-overview-title" className="workflow-overview">
        <div>
          <p className="workflow-overview__eyebrow">Planned workflow</p>
          <h2 id="workflow-overview-title">Guided from image input to point cloud</h2>
        </div>
        <ol className="workflow-steps">
          {WORKFLOW_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section aria-label="Application workspace" className="workspace-grid">
        <div className="workspace-grid__column">
          <UploadPanel />
          <StatusPanel />
        </div>
        <div className="workspace-grid__column">
          <DepthPreviewPanel />
          <ViewerPanel />
        </div>
      </section>
    </main>
  )
}
