/* The rings around the demo, in numbers. */

export const RINGS = 30;
const STEPS = 150, STRONG = 3, REST_LEVEL = 0.14;
/** The canvas is this many radii wide. */
const ROOM = 2.9;
/** Seconds to get going, and to come to rest after the last word. */
const RISE = 0.3, FALL = 1;

/** `level`: how loud. `aim`: where it is heading. `speed`: 0 at rest, 1 while someone talks. `time`: seconds the waves have moved. */
export type Sound = { level: number; aim: number; speed: number; time: number };
export const SILENCE: Sound = { level: REST_LEVEL, aim: REST_LEVEL, speed: 0, time: 4 };

/** The next picture after `dt` seconds. 0.965 and 0.87 are per frame at 60 a second, the power makes them fit any other rate. */
export function step(s: Sound, dt: number, talking: boolean): Sound {
  const frames = dt * 60;
  const aim = Math.max(REST_LEVEL, s.aim * 0.965 ** frames);
  const near = aim === REST_LEVEL && Math.abs(s.level - REST_LEVEL) < 0.002;
  const level = near ? REST_LEVEL : s.level + (aim - s.level) * (1 - 0.87 ** frames);
  const speed = Math.min(1, Math.max(0, s.speed + (talking ? dt / RISE : -dt / FALL)));
  return { aim, level, speed, time: s.time + dt * speed * speed * (3 - 2 * speed) };
}
export const isSilent = (s: Sound) => s.speed === 0 && s.level === REST_LEVEL;
/** A spoken word, `chance` from 0 to 1. */
export const speak = (s: Sound, chance: number): Sound => ({ ...s, aim: 0.62 + chance * 0.5 });

const share = (ring: number) => ring / (RINGS - 1);
export const wave = (a: number, t: number, k: number) => 0.5 * Math.sin(3 * a + 0.9 * t + 2.4 * k) + 0.32 * Math.sin(5 * a - 1.5 * t + 3.4 * k) + 0.24 * Math.sin(8 * a + 2.2 * t - 4 * k);
/** The distance from the middle, for R = 1. */
export function radius(ring: number, a: number, { time, level }: Pick<Sound, 'time' | 'level'>) {
  const k = share(ring);
  return 0.86 + 0.3 * k ** 1.25 + wave(a, time, k) * (0.008 + level * (0.03 + 0.12 * k));
}
/** Browsers draw a line of up to one pixel of the canvas about ten times faster than a wider one, and there are 29 of them in every frame.
    So on a sharp screen the fine rings stay that thin and get brighter instead. 0.99, or rounding could lift them over the pixel. */
export const line = (ring: number, ratio = 1) => (ring === STRONG ? { width: 2.4, alpha: 1 }
  : { width: 0.99 / Math.max(1, ratio), alpha: (0.42 * (1 - share(ring)) ** 1.3 + 0.05) * Math.max(1, ratio) });
/** Twice as sharp at most, and never more than 4096 across, which is where iPhones stop. */
export const pixelRatio = (size: number, screen: number) => Math.min(2, screen || 1, 4096 / size);

const ANGLES = Array.from({ length: STEPS }, (_, i) => { const a = (i / STEPS) * Math.PI * 2; return { a, x: Math.cos(a), y: Math.sin(a) }; });

function paint(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, size: number, sound: Sound) {
  const ratio = pixelRatio(size, devicePixelRatio), pixels = Math.round(size * ratio);
  if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = '#FFFFFF';
  const middle = size / 2, R = size / ROOM;
  for (let ring = RINGS - 1; ring >= 0; ring--) {
    const { width, alpha } = line(ring, ratio);
    ctx.beginPath();
    for (const { a, x, y } of ANGLES) {
      const r = R * radius(ring, a, sound);
      ctx.lineTo(middle + x * r, middle + y * r);
    }
    ctx.closePath();
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.stroke();
  }
}

/** Runs only while there is something to move and someone to see it. */
export function createRings(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  let sound = SILENCE, talking = false, seen = false, size = 0, frame = 0, last = 0;

  const draw = () => { if (ctx && size && seen) paint(canvas, ctx, size, sound); };
  const loop = (now: number) => {
    frame = 0;
    sound = step(sound, last ? Math.min(0.1, (now - last) / 1000) : 0, talking);
    last = now;
    draw();
    run();
  };
  const run = () => {
    if (seen && !frame && (talking || !isSilent(sound))) frame = requestAnimationFrame(loop);
    else if (!frame) last = 0;
  };
  const halt = () => { cancelAnimationFrame(frame); frame = last = 0; };
  const sizes = new ResizeObserver(() => { size = canvas.clientWidth; draw(); });
  sizes.observe(canvas);

  return {
    see(inView: boolean) { seen = inView; if (seen) { draw(); run(); } else halt(); },
    talk() { talking = true; run(); },
    word() { sound = speak(sound, Math.random()); run(); },
    /** Comes to rest within about a second, or at once. Nobody watching: also at once. */
    rest(atOnce: boolean) { talking = false; if (atOnce || !seen) { halt(); sound = SILENCE; draw(); } },
    end() { halt(); sizes.disconnect(); },
  };
}
