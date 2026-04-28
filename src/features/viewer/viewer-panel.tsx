import { EMPTY_STATE_MESSAGES, PANEL_IDS } from '../../constants/app'
import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'

export const ViewerPanel = () => (
  <Panel
    description="The final point-cloud scene will render here with camera framing and navigation controls."
    id={PANEL_IDS.viewer}
    title="3D viewer"
  >
    <div className="viewer-placeholder" aria-hidden="true" />
    <StateMessage
      body={EMPTY_STATE_MESSAGES.viewer}
      title="Viewer idle"
      tone="empty"
    />
  </Panel>
)
