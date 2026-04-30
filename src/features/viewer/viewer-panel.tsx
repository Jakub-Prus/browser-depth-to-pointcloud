import { useState } from 'react'

import { useAppState } from '../../app/use-app-state'
import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'
import {
  EMPTY_STATE_LABELS,
  PANEL_HINTS,
  PANEL_IDS,
  VIEWER_PANEL_LABELS,
} from '../../constants/app'
import {
  createPointCloudExportFilename,
  downloadPointCloudAsPly,
  EXPORT_ERROR_MESSAGES,
  EXPORT_PLY_ACTION_LABEL,
  EXPORT_SUCCESS_MESSAGE,
  getPointCloudExportError,
} from '../export/point-cloud-export'
import { PointCloudScene } from './point-cloud-scene'

export const ViewerPanel = () => {
  const {
    state: { assets, processingStatus, selectedFile },
  } = useAppState()
  const [exportFeedback, setExportFeedback] = useState<{
    body?: string
    scopeKey: string
    title: string
    tone: 'error' | 'success'
  } | null>(null)
  const exportScopeKey = `${selectedFile?.name ?? 'no-file'}:${assets.pointCloud?.pointCount ?? 0}`
  const exportError = getPointCloudExportError(assets.pointCloud)
  const isExportDisabled = Boolean(exportError)

  const handleExport = () => {
    if (!assets.pointCloud) {
      setExportFeedback({
        body: EXPORT_ERROR_MESSAGES.empty,
        scopeKey: exportScopeKey,
        title: 'Export unavailable',
        tone: 'error',
      })
      return
    }

    try {
      const exportFileName = createPointCloudExportFilename(selectedFile?.name ?? null)

      downloadPointCloudAsPly({
        fileName: exportFileName,
        pointCloud: assets.pointCloud,
      })
      setExportFeedback({
        body: exportFileName,
        scopeKey: exportScopeKey,
        title: EXPORT_SUCCESS_MESSAGE,
        tone: 'success',
      })
    } catch (error) {
      setExportFeedback({
        body:
          error instanceof Error ? error.message : EXPORT_ERROR_MESSAGES.failed,
        scopeKey: exportScopeKey,
        title: 'Export failed',
        tone: 'error',
      })
    }
  }
  const toolbar = (
    <button
      className="secondary-action"
      disabled={isExportDisabled}
      onClick={handleExport}
      type="button"
    >
      {EXPORT_PLY_ACTION_LABEL}
    </button>
  )

  if (assets.pointCloud) {
    return (
      <Panel
        hint={VIEWER_PANEL_LABELS.exportHint}
        id={PANEL_IDS.viewer}
        title="Viewer"
        toolbar={toolbar}
      >
        <div className="viewer-summary" aria-label={VIEWER_PANEL_LABELS.viewerAriaLabel}>
          <span>{VIEWER_PANEL_LABELS.ready}</span>
          <span>{`${assets.pointCloud.pointCount.toLocaleString()} ${VIEWER_PANEL_LABELS.pointCountSuffix}`}</span>
        </div>
        {exportError ? (
          <StateMessage title="Export unavailable" body={exportError} tone="error" />
        ) : null}
        {exportFeedback?.scopeKey === exportScopeKey ? (
          <StateMessage
            body={exportFeedback.body}
            title={exportFeedback.title}
            tone={exportFeedback.tone}
          />
        ) : null}
        <PointCloudScene pointCloud={assets.pointCloud} />
      </Panel>
    )
  }

  const isLoading = processingStatus === 'loading' && selectedFile
  const isErrored = processingStatus === 'error'

  return (
    <Panel hint={PANEL_HINTS.viewer} id={PANEL_IDS.viewer} title="Viewer" toolbar={toolbar}>
      <div className="surface-placeholder surface-placeholder--viewer" aria-hidden="true" />
      <StateMessage
        body={isErrored ? VIEWER_PANEL_LABELS.errorBody : undefined}
        title={
          isLoading
            ? VIEWER_PANEL_LABELS.loading
            : isErrored
              ? VIEWER_PANEL_LABELS.error
              : EMPTY_STATE_LABELS.viewer
        }
        tone={isErrored ? 'error' : isLoading ? 'info' : 'empty'}
      />
    </Panel>
  )
}
