import { useId, useState } from 'react'

interface HintProps {
  label: string
  text: string
}

export const Hint = ({ label, text }: HintProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const tooltipId = useId()

  return (
    <div className="hint">
      <button
        aria-describedby={isOpen ? tooltipId : undefined}
        aria-label={label}
        className="hint__button"
        onBlur={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        type="button"
      >
        ?
      </button>
      {isOpen ? (
        <div className="hint__tooltip" id={tooltipId} role="tooltip">
          {text}
        </div>
      ) : null}
    </div>
  )
}
