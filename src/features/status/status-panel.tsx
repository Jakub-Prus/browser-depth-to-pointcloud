import { useAppState } from '../../app/use-app-state'
import {
  DEPTH_MODEL_OPTIONS,
  type DepthModelId,
} from '../inference/inference-runtime'
import {
  PANEL_HINTS,
  PANEL_IDS,
  STATUS_BODIES,
  STATUS_FALLBACK_ERROR,
  STATUS_PANEL_LABELS,
  STATUS_RUNTIME_UNAVAILABLE,
  STATUS_TITLES,
} from '../../constants/app'
import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'

const statusToneMap = {
  idle: 'info',
  loading: 'info',
  ready: 'success',
  error: 'error',
} as const

export const StatusPanel = () => {
  const {
    dispatch,
    state: {
      errorMessage,
      processingStatus,
      runtimeLabel,
      selectedDepthModelId,
      selectedFile,
    },
  } = useAppState()

  const selectedFileSummary = selectedFile
    ? `${selectedFile.name} - ${selectedFile.width} x ${selectedFile.height} - ${selectedFile.sizeInBytes.toLocaleString()} bytes`
    : 'None'

  const runtimeSummary =
    runtimeLabel ?? (processingStatus === 'error' ? STATUS_RUNTIME_UNAVAILABLE : STATUS_TITLES.idle)

  const message = (() => {
    switch (processingStatus) {
      case 'error':
        return {
          title: STATUS_TITLES.error,
          body: errorMessage ?? STATUS_FALLBACK_ERROR,
        }
      case 'loading':
        return {
          title: STATUS_TITLES.loading,
          body: STATUS_BODIES.loading,
        }
      case 'ready':
        return {
          title: STATUS_TITLES.ready,
        }
      case 'idle':
      default:
        return {
          title: STATUS_TITLES.idle,
        }
    }
  })()

  return (
    <Panel hint={PANEL_HINTS.status} id={PANEL_IDS.status} title="Status">
      <dl className="status-metadata">
        <div>
          <dt>{STATUS_PANEL_LABELS.depthModel}</dt>
          <dd>
            <label className="status-select">
              <span className="visually-hidden">{STATUS_PANEL_LABELS.depthModel}</span>
              <select
                aria-label={STATUS_PANEL_LABELS.depthModel}
                className="status-select__control"
                onChange={(event) =>
                  dispatch({
                    type: 'set-depth-model',
                    depthModelId: event.target.value as DepthModelId,
                  })
                }
                value={selectedDepthModelId}
              >
                {DEPTH_MODEL_OPTIONS.map((modelOption) => (
                  <option key={modelOption.id} value={modelOption.id}>
                    {modelOption.label}
                  </option>
                ))}
              </select>
            </label>
          </dd>
        </div>
        <div>
          <dt>File</dt>
          <dd>{selectedFileSummary}</dd>
        </div>
        <div>
          <dt>Runtime</dt>
          <dd>{runtimeSummary}</dd>
        </div>
      </dl>
      <p className="status-caption">{STATUS_PANEL_LABELS.modelSwitchHelp}</p>
      <div aria-busy={processingStatus === 'loading'}>
        <StateMessage
          body={message.body}
          title={message.title}
          tone={statusToneMap[processingStatus]}
        />
      </div>
    </Panel>
  )
}
