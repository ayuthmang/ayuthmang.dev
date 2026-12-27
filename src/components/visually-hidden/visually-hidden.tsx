import React from 'react'

/**
 * Text for screen readers only. In development, holding Alt reveals it.
 */
function VisuallyHidden({ children }: { children: React.ReactNode }) {
  const [forceShow, setForceShow] = React.useState(false)

  React.useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      const handleKeyDown = (ev: KeyboardEvent) => {
        if (ev.key === 'Alt') {
          setForceShow(true)
        }
      }

      const handleKeyUp = () => {
        setForceShow(false)
      }

      window.addEventListener('keydown', handleKeyDown)
      window.addEventListener('keyup', handleKeyUp)

      return () => {
        window.removeEventListener('keydown', handleKeyDown)
        window.removeEventListener('keyup', handleKeyUp)
      }
    }
  }, [])

  if (forceShow) {
    return <>{children}</>
  }

  // `sr-only`, not `hidden`: `display: none` removes the text from the
  // accessibility tree as well, which left its buttons without a name.
  // A span, so it is valid inside a button.
  return <span className="sr-only">{children}</span>
}

export default VisuallyHidden
