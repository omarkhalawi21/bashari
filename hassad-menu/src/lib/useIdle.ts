import { useEffect, useRef } from 'react'

/** Calls `onIdle` once after `ms` with no touch, key or wheel input. */
export function useIdle(ms: number, onIdle: () => void) {
  const cb = useRef(onIdle)
  cb.current = onIdle

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const arm = () => {
      clearTimeout(t)
      t = setTimeout(() => cb.current(), ms)
    }
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }))
    arm()
    return () => {
      clearTimeout(t)
      events.forEach((e) => window.removeEventListener(e, arm))
    }
  }, [ms])
}
