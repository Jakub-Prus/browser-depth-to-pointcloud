import type { PropsWithChildren, ReactNode } from 'react'

import { Hint } from './hint'

interface PanelProps extends PropsWithChildren {
  hint?: string
  id: string
  title: string
  toolbar?: ReactNode
}

export const Panel = ({ children, hint, id, title, toolbar }: PanelProps) => (
  <section aria-labelledby={`${id}-title`} className="panel" id={id}>
    <header className="panel__header">
      <h2 id={`${id}-title`}>{title}</h2>
      <div className="panel__header-actions">
        {hint ? <Hint label={`More about ${title.toLowerCase()}`} text={hint} /> : null}
        {toolbar ? <div className="panel__toolbar">{toolbar}</div> : null}
      </div>
    </header>
    <div className="panel__body">{children}</div>
  </section>
)
