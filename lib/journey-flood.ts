import { startVoiceDemo } from './events';

let flooding = false;

/** The mic grows into the black voice scene, as it does in the app. */
export async function floodToVoice(mic: HTMLElement, className: string) {
  const voice = document.getElementById('voice');
  if (flooding || !voice) return;
  flooding = true;
  const from = mic.getBoundingClientRect(), x = from.left + from.width / 2, y = from.top + from.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const dot = document.createElement('div');
  dot.className = className;
  Object.assign(dot.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  document.body.append(dot);
  try {
    await dot.animate({ transform: ['scale(.86)', `scale(${(reach / from.width) * 2 + 0.1})`] }, { duration: 620, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' }).finished;
    scrollTo({ top: voice.getBoundingClientRect().top + scrollY, behavior: 'instant' });
    startVoiceDemo();
    await dot.animate({ opacity: [1, 0] }, { duration: 300, fill: 'forwards' }).finished;
  } finally {
    dot.remove();
    flooding = false;
  }
}
