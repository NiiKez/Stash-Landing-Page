/* How scenes talk to each other without knowing each other. */

/** The mic on the Capture card has brought the page to the voice scene: start the demo and focus its button. */
export const VOICE_START = 'voice:start';
export const startVoiceDemo = () => dispatchEvent(new Event(VOICE_START));

/** For scenes that follow the scroll. Fires at most once per frame, and once at the start. */
export function onScrollFrame(fn: () => void) {
  let frame = 0;
  const queue = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; fn(); }); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  queue();
  return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
}
