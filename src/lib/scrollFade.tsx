import * as React from 'react'

export interface ScrollEdgeState {
  top: boolean
  bottom: boolean
}

export function useScrollFade<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null)
  const [edges, setEdges] = React.useState<ScrollEdgeState>({ top: false, bottom: false })

  const update = React.useCallback(() => {
    const element = ref.current
    if (!element) {
      setEdges((previous) => (previous.top || previous.bottom ? { top: false, bottom: false } : previous))
      return
    }
    const top = element.scrollTop > 1
    const bottom = element.scrollTop + element.clientHeight < element.scrollHeight - 1
    setEdges((previous) =>
      previous.top === top && previous.bottom === bottom ? previous : { top, bottom },
    )
  }, [])

  React.useEffect(() => {
    update()
  })

  React.useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') {
      return undefined
    }
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [update])

  return { ref, edges, onScroll: update }
}

export function ScrollEdgeFades({ edges }: { edges: ScrollEdgeState }) {
  if (!edges.top && !edges.bottom) {
    return null
  }
  return (
    <>
      {edges.top ? (
        <div
          aria-hidden="true"
          data-as="scroll-fade-top"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3 bg-[linear-gradient(180deg,var(--as-surface-raised),transparent)]"
        />
      ) : null}
      {edges.bottom ? (
        <div
          aria-hidden="true"
          data-as="scroll-fade-bottom"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3 bg-[linear-gradient(0deg,var(--as-surface-raised),transparent)]"
        />
      ) : null}
    </>
  )
}
