import { EMPTY_STATE_MESSAGES, PANEL_IDS } from '../../constants/app'
import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'

export const UploadPanel = () => (
  <Panel
    description="Local image input, validation messaging, and preview controls start here."
    id={PANEL_IDS.upload}
    title="Source image"
  >
    <StateMessage
      body={EMPTY_STATE_MESSAGES.upload}
      title="Upload controls pending"
      tone="empty"
    />
  </Panel>
)
