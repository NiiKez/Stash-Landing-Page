'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from '@/components/site/Icon';
import { VOICE } from '@/content/landing';
import { VOICE_START } from '@/lib/events';
import { calm, useChosenStill } from '@/lib/motion';
import { createRings } from './voice-rings';
import { BEFORE, clock, FRESH, momentAt, WHOLE, WORDS } from './voice-script';
import css from './Voice.module.css';

/** A played demo, nothing is recorded. The HTML is its end: the whole sentence and “Got it”. */
export function VoiceDemo() {
  const demo = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), button = useRef<HTMLButtonElement>(null);
  const toggle = useRef<() => void>(undefined);
  const [moment, setMoment] = useState(WHOLE);
  const [playing, setPlaying] = useState(false);
  const still = useChosenStill();
  const over = moment === WHOLE;

  useEffect(() => {
    const block = demo.current, scene = block?.closest('section');
    if (!block || !scene || !canvas.current) return;
    const rings = createRings(canvas.current);
    let on = false, played = false, from = 0, timer = 0, spoken = 0;

    const stop = () => {
      clearTimeout(timer);
      on = false;
      rings.rest(calm());
      setPlaying(false);
      setMoment(WHOLE);
    };
    const tick = () => {
      const { next, ...now } = momentAt(performance.now() - from);
      if (next === null) return stop();
      if (now.spoken > spoken && !calm()) rings.word();
      spoken = now.spoken;
      setMoment(now);
      timer = window.setTimeout(tick, next);
    };
    const start = () => {
      clearTimeout(timer);
      on = played = true;
      spoken = 0;
      from = performance.now();
      if (!calm()) rings.talk();
      setPlaying(true);
      tick();
    };
    toggle.current = () => (on ? stop() : start());

    // The sentence waits for its turn, so it doesn't vanish when the demo starts
    const wait = () => setMoment(played || calm() ? WHOLE : BEFORE);
    setPlaying(false);
    wait();
    // Paper gets the whole sentence, and the browser doesn't wait for React
    const paper = () => flushSync(stop);
    addEventListener('beforeprint', paper);
    addEventListener('afterprint', wait);

    const inView = new IntersectionObserver(entries => {
      const seen = entries[entries.length - 1].isIntersecting;
      rings.see(seen);
      if (!seen && on) stop();
    });
    const enough = new IntersectionObserver(entries => {
      if (entries[entries.length - 1].intersectionRatio >= 0.45 && !played && !calm()) start();
    }, { threshold: 0.45 });
    inView.observe(scene);
    enough.observe(block);

    const fromMic = () => { if (!calm()) start(); button.current?.focus({ preventScroll: true }); };
    addEventListener(VOICE_START, fromMic);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const settle = () => { if (calm()) stop(); };
    reduce.addEventListener('change', settle);

    return () => {
      clearTimeout(timer);
      rings.end();
      inView.disconnect();
      enough.disconnect();
      removeEventListener(VOICE_START, fromMic);
      removeEventListener('beforeprint', paper);
      removeEventListener('afterprint', wait);
      reduce.removeEventListener('change', settle);
    };
  }, [still]);

  return (
    <div ref={demo} className={css.demo} data-demo>
      <canvas ref={canvas} aria-hidden="true" hidden={still} />
      <p className={css.head}><span>{over ? VOICE.gotIt : VOICE.listening}</span><span className={css.time}>{clock(moment.seconds)}</span></p>
      <p className="sr">{VOICE.spoken}</p>
      <p className={`${css.spoken} t-spoken`} aria-hidden="true">
        {WORDS.map((word, i) => <span key={i} className={i >= moment.spoken ? css.unsaid : !over && i < moment.spoken - FRESH ? css.old : undefined}>{word} </span>)}
      </p>
      <div className={css.foot}>
        <button ref={button} type="button" className={`${css.play} ${playing ? css.playing : ''} needs-js`} aria-label={playing ? VOICE.stop : VOICE.play} onClick={() => toggle.current?.()}>
          <i /><Icon name="microphone" />
        </button>
        <p className="t-small">{VOICE.note}</p>
      </div>
    </div>
  );
}
