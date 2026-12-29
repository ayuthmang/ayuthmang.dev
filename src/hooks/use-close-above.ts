import React from 'react'

/**
 * Closes a small-screen-only dialog when the viewport starts matching `query`
 * (the width at which its trigger and content are hidden by CSS).
 *
 * Without this, a dialog opened on a narrow screen stays open after a rotation
 * or a window resize: invisible or stranded over the desktop layout, with the
 * page still scroll-locked behind it.
 */
export function useCloseAbove(
  query: string,
  open: boolean,
  onOpenChange: (open: boolean) => void,
) {
  React.useEffect(() => {
    if (!open) return
    const media = window.matchMedia(query)
    const close = () => {
      if (media.matches) onOpenChange(false)
    }
    close()
    media.addEventListener('change', close)
    return () => media.removeEventListener('change', close)
  }, [query, open, onOpenChange])
}
