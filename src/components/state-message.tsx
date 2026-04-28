interface StateMessageProps {
  body: string
  tone: 'empty' | 'error' | 'info' | 'success'
  title: string
}

export const StateMessage = ({ body, tone, title }: StateMessageProps) => (
  <div className={`state-message state-message--${tone}`}>
    <p className="state-message__title">{title}</p>
    <p className="state-message__body">{body}</p>
  </div>
)
