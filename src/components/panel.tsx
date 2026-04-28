import type { PropsWithChildren, ReactNode } from 'react'

interface PanelProps extends PropsWithChildren {
  description: string
  id: string
  title: string
  toolbar?: ReactNode
}

export const Panel = ({ children, description, id, title, toolbar }: PanelProps) => (
  <section aria-labelledby={`${id}-title`} className="panel" id={id}>
    <header className="panel__header">
      <div>
        <p className="panel__eyebrow">Workflow panel</p>
        <h2 id={`${id}-title`}>{title}</h2>
      </div>
      {toolbar ? <div className="panel__toolbar">{toolbar}</div> : null}
    </header>
    <p className="panel__description">{description}</p>
    <div className="panel__body">{children}</div>
  </section>
)
