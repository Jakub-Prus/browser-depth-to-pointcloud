import { EMPTY_STATE_MESSAGES, PANEL_IDS } from '../../constants/app'
import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'

export const DepthPreviewPanel = () => (
  <Panel
    description="Normalized depth output will be visualized here once the inference layer is in place."
    id={PANEL_IDS.depthPreview}
    title="Depth preview"
  >
    <StateMessage
      body={EMPTY_STATE_MESSAGES.depthPreview}
      title="Depth map not generated"
      tone="empty"
    />
  </Panel>
)
