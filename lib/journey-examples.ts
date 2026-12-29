import { EXAMPLES } from '@/content/examples';

/** The Capture card's examples, typing themselves: all five once, then the first one comes back and stays. */
export function createExamples({ show, next, awake }: {
  /** What stands there now, letter by letter */
  show: (text: string) => void;
  /** The whole sentence that comes next */
  next: (text: string) => void;
  awake: (on: boolean) => void;
}) {
  let at = 0, shown = EXAMPLES[0].length, timer: ReturnType<typeof setTimeout> | undefined;
  const current = () => EXAMPLES[at % EXAMPLES.length];
  const wait = (fn: () => void, ms: number) => { timer = setTimeout(fn, ms); };
  const draw = () => show(current().slice(0, shown));

  function erase() {
    if (shown > 0) {
      shown = Math.max(0, shown - 2);
      draw();
      wait(erase, 16);
      return;
    }
    at++;
    next(current());
    wait(type, 420);
  }
  function type() {
    shown++;
    draw();
    if (shown < current().length) wait(type, 38 + Math.random() * 46);
    else if (at < EXAMPLES.length) wait(erase, 3400);
    else awake(false);
  }

  return {
    /** {idea} is always the whole sentence, also while it is half typed */
    current,
    pause() {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      awake(false);
      if (shown === current().length) return;
      shown = current().length;
      draw();
    },
    resume(ms: number) {
      clearTimeout(timer);
      if (at === EXAMPLES.length) return; // once is enough
      awake(true);
      wait(erase, ms);
    },
  };
}
