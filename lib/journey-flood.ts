import { startVoiceDemo } from './events';

/** What stays free above and below, less than there is between two paragraphs */
const AIR = 16;

let flooding = false;

/** How far to scroll in a window `high` pixels high: to the top of the scene, if the demo fits below it. In a lower one to the first of its
    texts from which the whole demo still fits, so nothing is cut through, and in a very low one to the demo alone. The button is always in view. */
function wayTo(voice: HTMLElement, high: number) {
  const [scene, demo] = [voice, voice.querySelector('[data-demo]')!].map(el => el.getBoundingClientRect());
  const least = demo.bottom + AIR - high;
  if (demo.bottom - scene.top <= high) return scene.top;
  const texts = [...voice.querySelectorAll('h2, h2 ~ p')].map(el => el.getBoundingClientRect().top - AIR);
  return texts.find(y => y >= least) ?? Math.max((demo.top + demo.bottom - high) / 2, least);
}

/** The mic grows into the black voice scene, as it does in the app. */
export async function floodToVoice(mic: HTMLElement, className: string) {
  const voice = document.getElementById('voice');
  if (flooding || !voice) return;
  flooding = true;
  const from = mic.getBoundingClientRect(), x = from.left + from.width / 2, y = from.top + from.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const dot = document.createElement('div');
  dot.className = className;
  dot.style.cssText = 'height: 100vh; height: 100svh';
  document.body.append(dot);
  const high = dot.offsetHeight; // with the bars of a phone’s browser, also while they are away
  Object.assign(dot.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  try {
    await dot.animate({ transform: ['scale(.86)', `scale(${(reach / from.width) * 2 + 0.1})`] }, { duration: 620, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' }).finished;
    scrollTo({ top: wayTo(voice, high) + scrollY, behavior: 'instant' });
    startVoiceDemo();
    await dot.animate({ opacity: [1, 0] }, { duration: 300, fill: 'forwards' }).finished;
  } finally {
    dot.remove();
    flooding = false;
  }
}
