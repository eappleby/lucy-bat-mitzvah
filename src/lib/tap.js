// One "the visitor pressed here" signal for the whole page, for mouse clicks and finger taps.
//
// An iPhone sends no click for a tap on something that is not clickable itself (a drawing,
// a heading, open water), so a click listener on the document misses most taps there.
// Pointer events do arrive for every touch, so finger and pen taps are read from pointerdown
// and pointerup, and the mouse and keyboard still come through click.
//
// A handler gets { x, y, touch }: the point in viewport coordinates, and whether it was a
// finger or pen. Returning true means it used the press, which keeps the press from also
// reaching whatever is underneath (a button, a photo).

const MOVE_PX = 12 // moving further than this is a scroll or a drag, not a tap
const HOLD_MS = 700 // holding longer than this is not a tap
const OWN_CLICK_MS = 800 // the click a tap brings with it arrives well inside this
const OWN_CLICK_PX = 40

const handlers = new Set()
let down = null // the finger that is on the screen
let lastTap = null // the last finger tap, until its own click has come and gone

function fire(x, y, touch) {
  let used = false
  for (const h of [...handlers]) if (h({ x, y, touch }) === true) used = true
  return used
}

function onPointerDown(e) {
  down = e.pointerType === 'mouse' || !e.isPrimary ? null : { id: e.pointerId, x: e.clientX, y: e.clientY, at: Date.now() }
}

function onPointerUp(e) {
  const d = down
  down = null
  if (!d || d.id !== e.pointerId) return
  if (Date.now() - d.at > HOLD_MS || Math.hypot(e.clientX - d.x, e.clientY - d.y) > MOVE_PX) return
  lastTap = { x: e.clientX, y: e.clientY, at: Date.now(), used: fire(e.clientX, e.clientY, true) }
}

function onPointerCancel() {
  down = null // the browser took the touch over to scroll or zoom
}

function onClick(e) {
  const t = lastTap
  lastTap = null
  // The click that follows a finger tap: the tap was already handled on pointerup.
  if (t && Date.now() - t.at < OWN_CLICK_MS && Math.hypot(e.clientX - t.x, e.clientY - t.y) < OWN_CLICK_PX) {
    if (t.used) stop(e)
    return
  }
  if (fire(e.clientX, e.clientY, false)) stop(e)
}

function stop(e) {
  e.preventDefault()
  e.stopPropagation()
}

// Listen for presses anywhere on the page. Returns a function that stops listening.
export function onPagePress(handler) {
  if (!handlers.size) {
    document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
    document.addEventListener('pointerup', onPointerUp, { capture: true, passive: true })
    document.addEventListener('pointercancel', onPointerCancel, { capture: true, passive: true })
    document.addEventListener('click', onClick, true)
  }
  handlers.add(handler)
  return () => {
    handlers.delete(handler)
    if (handlers.size) return
    document.removeEventListener('pointerdown', onPointerDown, { capture: true })
    document.removeEventListener('pointerup', onPointerUp, { capture: true })
    document.removeEventListener('pointercancel', onPointerCancel, { capture: true })
    document.removeEventListener('click', onClick, true)
    down = null
    lastTap = null
  }
}
