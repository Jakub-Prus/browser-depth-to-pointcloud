import { PANEL_IDS, STATUS_COPY } from '../../constants/app'
import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'
import { useAppState } from '../../app/use-app-state'

const statusToneMap = {
  idle: 'info',
  loading: 'info',
  ready: 'success',
  error: 'error',
} as const

export const StatusPanel = () => {
  const {
    state: { errorMessage, processingStatus, runtimeLabel, selectedFile },
  } = useAppState()

  const selectedFileSummary = selectedFile
    ? `${selectedFile.name} • ${selectedFile.type} • ${selectedFile.sizeInBytes.toLocaleString()} bytes`
    : 'No file selected'

  const runtimeSummary = runtimeLabel ?? 'Runtime not initialized'

  const statusCopy = (() => {
    switch (processingStatus) {
      case 'loading':
        return {
          title: STATUS_COPY.loadingTitle,
          body: STATUS_COPY.loadingBody,
        }
      case 'ready':
        return {
          title: STATUS_COPY.readyTitle,
          body: STATUS_COPY.readyBody,
        }
      case 'error':
        return {
          title: STATUS_COPY.errorTitle,
          body: errorMessage ?? 'An unknown workflow error occurred.',
        }
      case 'idle':
      default:
        return {
          title: STATUS_COPY.idleTitle,
          body: STATUS_COPY.idleBody,
        }
    }
  })()

  return (
    <Panel
      description="Workflow readiness, runtime details, and recoverable errors are surfaced here."
      id={PANEL_IDS.status}
      title="Workflow status"
    >
      <dl className="status-metadata">
        <div>
          <dt>Selected file</dt>
          <dd>{selectedFileSummary}</dd>
        </div>
        <div>
          <dt>Runtime</dt>
          <dd>{runtimeSummary}</dd>
        </div>
      </dl>
      <div aria-busy={processingStatus === 'loading'}>
        <StateMessage
          body={statusCopy.body}
          title={statusCopy.title}
          tone={statusToneMap[processingStatus]}
        />
      </div>
    </Panel>
  )
}
