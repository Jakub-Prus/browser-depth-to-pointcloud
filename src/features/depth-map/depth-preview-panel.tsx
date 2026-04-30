import { useAppState } from '../../app/use-app-state'
import {
  DEPTH_PANEL_LABELS,
  EMPTY_STATE_LABELS,
  PANEL_HINTS,
  PANEL_IDS,
} from '../../constants/app'
import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'

export const DepthPreviewPanel = () => {
  const {
    state: { assets, processingStatus, selectedFile },
  } = useAppState()

  if (assets.depthMap && selectedFile) {
    return (
      <Panel hint={PANEL_HINTS.depthPreview} id={PANEL_IDS.depthPreview} title="Depth">
        <figure className="image-preview">
          <img
            alt={`${DEPTH_PANEL_LABELS.previewAltPrefix} ${selectedFile.name}`}
            className="image-preview__image"
            src={assets.depthMap.url}
          />
          <figcaption className="image-preview__caption">
            <span>{DEPTH_PANEL_LABELS.previewTitle}</span>
            <span>{`${assets.depthMap.width} x ${assets.depthMap.height}`}</span>
          </figcaption>
        </figure>
      </Panel>
    )
  }

  return (
    <Panel hint={PANEL_HINTS.depthPreview} id={PANEL_IDS.depthPreview} title="Depth">
      <div className="surface-placeholder surface-placeholder--depth" aria-hidden="true" />
      <StateMessage
        title={
          processingStatus === 'loading' && selectedFile
            ? DEPTH_PANEL_LABELS.loading
            : EMPTY_STATE_LABELS.depthPreview
        }
        tone={processingStatus === 'loading' && selectedFile ? 'info' : 'empty'}
      />
    </Panel>
  )
}
