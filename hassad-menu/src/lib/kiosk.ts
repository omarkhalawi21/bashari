/**
 * Make the page behave like an appliance on the counter iPad:
 * no pinch-zoom, no double-tap zoom, no long-press menus.
 * (CSS in index.css handles selection, callouts and overscroll.)
 */
export function enableKioskMode() {
  document.body.classList.add('kiosk')

  // iOS Safari ignores user-scalable=no; block its proprietary gesture events.
  const stop = (e: Event) => e.preventDefault()
  for (const t of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(t, stop, { passive: false })
  }

  // Multi-finger touches = pinch. Kill them.
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault()
    },
    { passive: false },
  )

  // Double-tap zoom is disabled by `touch-action: pan-x pan-y` in CSS; a JS
  // blocker would also swallow fast repeat taps on prev/next.

  document.addEventListener('contextmenu', stop)
}
