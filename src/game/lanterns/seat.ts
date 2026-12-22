/**
 * Sitting on the bench of a Lantern Pier: messages at the bottom of the screen wait, so that nothing
 * covers "Stand up" or the evening lights.
 */
let seated = false;
const listeners = new Set<(on: boolean) => void>();

export const isSeated = () => seated;

export function setSeated(on: boolean) {
  if (seated === on) return;
  seated = on;
  for (const f of [...listeners]) f(on);
}

/** Tells when the resident sits down or stands up; returns the way to stop listening. */
export function onSeat(f: (on: boolean) => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}
