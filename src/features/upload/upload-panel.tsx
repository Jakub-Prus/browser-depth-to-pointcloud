import { useEffect, useRef, type ChangeEvent } from 'react'

import { Panel } from '../../components/panel'
import { StateMessage } from '../../components/state-message'
import { useAppState } from '../../app/use-app-state'
import {
  EMPTY_STATE_LABELS,
  PANEL_HINTS,
  PANEL_IDS,
  PRIMARY_ACTION_LABEL,
  REPLACE_ACTION_LABEL,
  RESET_ACTION_LABEL,
  UPLOAD_PANEL_LABELS,
} from '../../constants/app'
import {
  IMAGE_INPUT_ACCEPT,
  IMAGE_CAPABILITY_LABELS,
  IMAGE_RECOVERY_MESSAGE,
  prepareImageSelection,
} from './image-file'

export const UploadPanel = () => {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const latestSelectionIdRef = useRef(0)
  const previewUrlRef = useRef<string | null>(null)

  const {
    dispatch,
    state: { assets, errorMessage, processingStatus, selectedFile },
  } = useAppState()

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  const clearPreviewUrl = () => {
    if (!previewUrlRef.current) {
      return
    }

    URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
  }

  const resetWorkflow = () => {
    latestSelectionIdRef.current += 1
    clearPreviewUrl()

    if (inputRef.current) {
      inputRef.current.value = ''
    }

    dispatch({ type: 'reset-workflow' })
  }

  const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) {
      return
    }

    const selectionId = latestSelectionIdRef.current + 1
    latestSelectionIdRef.current = selectionId

    dispatch({ type: 'set-processing-status', status: 'loading' })

    const result = await prepareImageSelection(file)

    if (selectionId !== latestSelectionIdRef.current) {
      if (result.status === 'success') {
        URL.revokeObjectURL(result.previewUrl)
      }

      return
    }

    if (result.status === 'error') {
      resetWorkflow()
      dispatch({ type: 'set-error', errorMessage: result.message })

      return
    }

    clearPreviewUrl()
    previewUrlRef.current = result.previewUrl

    dispatch({
      type: 'apply-image-selection',
      file: result.fileSummary,
      sourceImageUrl: result.previewUrl,
    })
  }

  const hasPreview = Boolean(assets.sourceImageUrl && selectedFile)
  const actionLabel = hasPreview ? REPLACE_ACTION_LABEL : PRIMARY_ACTION_LABEL
  const showReset = hasPreview || processingStatus === 'error'

  return (
    <Panel
      hint={PANEL_HINTS.upload}
      id={PANEL_IDS.upload}
      title="Image"
      toolbar={
        showReset ? (
          <button className="secondary-action" onClick={resetWorkflow} type="button">
            {RESET_ACTION_LABEL}
          </button>
        ) : undefined
      }
    >
      <button
        className="primary-action"
        onClick={() => inputRef.current?.click()}
        type="button"
      >
        {actionLabel}
      </button>
      <input
        accept={IMAGE_INPUT_ACCEPT}
        aria-label={actionLabel}
        className="visually-hidden-input"
        onChange={handleInputChange}
        ref={inputRef}
        type="file"
      />
      <div className="panel-tags" aria-label="Image input capabilities">
        {IMAGE_CAPABILITY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      {hasPreview && assets.sourceImageUrl && selectedFile ? (
        <figure className="image-preview">
          <img
            alt={`${UPLOAD_PANEL_LABELS.previewAltPrefix} ${selectedFile.name}`}
            className="image-preview__image"
            src={assets.sourceImageUrl}
          />
          <figcaption className="image-preview__caption">
            <span>{UPLOAD_PANEL_LABELS.previewTitle}</span>
            <span>{`${selectedFile.width} x ${selectedFile.height}`}</span>
          </figcaption>
        </figure>
      ) : (
        <StateMessage
          body={errorMessage ? IMAGE_RECOVERY_MESSAGE : undefined}
          title={errorMessage ? 'Choose another image' : EMPTY_STATE_LABELS.upload}
          tone={errorMessage ? 'info' : 'empty'}
        />
      )}
      {hasPreview ? (
        <StateMessage title={UPLOAD_PANEL_LABELS.ready} tone="success" />
      ) : null}
    </Panel>
  )
}
