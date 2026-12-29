'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Badge } from '@/components/site/Badge';
import { Button } from '@/components/site/Button';
import { Icon } from '@/components/site/Icon';
import { EXAMPLES, IDEA_MAX } from '@/content/examples';
import { CAPTURE, SAVED } from '@/content/landing';
import { cleanIdea, useIdea } from '@/lib/idea';
import { createExamples } from '@/lib/journey-examples';
import { fitIdea } from '@/lib/journey-fit';
import { floodToVoice } from '@/lib/journey-flood';
import { calm, isRunning } from '@/lib/motion';
import { toast } from '@/lib/toast';
import css from './Capture.module.css';
import { Scene, useStage } from './Stage';

declare global {
  interface Window { __tapped?: [words: string, y: number] }
}

/** Changes the letters and keeps the text node. For a new one Chrome looks at every `:has()` rule again and restyles 70 elements all over the page. */
function write(el: HTMLElement, text: string) {
  if (el.firstChild) (el.firstChild as Text).data = text;
  else el.textContent = text;
}

/** The page starts as the app's Capture screen: whatever is typed here becomes the project in the next scenes. */
export function Capture() {
  const { setIdea } = useIdea();
  const { running, goTo } = useStage();
  const card = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement>(null), mirror = useRef<HTMLDivElement>(null), typed = useRef<HTMLSpanElement>(null);
  const [awake, setAwake] = useState(false);
  const [off, setOff] = useState(false); // the empty field has the focus
  const [hint, setHint] = useState('');
  const [spoken, setSpoken] = useState('');
  const told = useRef<string>(EXAMPLES[0]), rest = useRef(0); // the idea the page has, and the timer for someone who stops typing

  /** A new idea makes the journey measure itself. So it is told while nothing moves, and the first scroll and Save don't have to wait for it. */
  const tell = useCallback((text: string) => {
    if (text === told.current) return;
    told.current = text;
    flushSync(() => setIdea(text));
  }, [setIdea]);
  const fit = useCallback((text: string) => {
    write(mirror.current!, text || ' ');
    fitIdea(card.current!);
  }, []);
  // eslint-disable-next-line react-hooks/refs -- the functions are only called later, never while rendering
  const [examples] = useState(() => createExamples({ show: text => write(typed.current!, text), next: text => { fit(text); tell(text); }, awake: setAwake }));

  const look = useCallback(() => {
    const el = field.current!, focused = document.activeElement === el, left = IDEA_MAX - el.value.length;
    setOff(focused && !cleanIdea(el.value));
    setHint(left <= CAPTURE.leftFrom ? CAPTURE.left(left) : '');
    fit(focused || el.value ? el.value : examples.current());
  }, [examples, fit]);

  /** The words on the card become the idea of the whole page: what was typed, or the whole example on show. */
  const commit = useCallback(() => {
    const text = cleanIdea(field.current!.value) || examples.current();
    examples.pause();
    clearTimeout(rest.current);
    if (mirror.current!.textContent !== text) fit(text);
    tell(text);
  }, [examples, fit, tell]);

  const rested = useCallback(() => scrollY < 1 && !document.hidden && document.activeElement !== field.current && !cleanIdea(field.current!.value), []);
  const resume = useCallback((ms: number) => { if (running && rested()) examples.resume(ms); }, [examples, rested, running]);

  useEffect(() => {
    // Someone was faster than the script
    if (field.current!.value || document.activeElement === field.current) { look(); if (scrollY >= 1) queueMicrotask(commit); }
    resume(3000);
    let top = scrollY < 1;
    const onScroll = () => {
      if (scrollY >= 1) commit();
      else if (!top) resume(2600);
      top = scrollY < 1;
    };
    const onVisible = () => { if (document.hidden) examples.pause(); else resume(2600); };
    addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisible);
    return () => { examples.pause(); clearTimeout(rest.current); removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onVisible); };
  }, [commit, examples, look, resume]);

  // The count is read out when someone stops typing, not with every letter
  useEffect(() => {
    const timer = setTimeout(() => setSpoken(hint), hint === CAPTURE.empty ? 0 : 1000);
    return () => clearTimeout(timer);
  }, [hint]);

  /** After a few pixels of scrolling a copy of the card is on show. Whoever uses the real one wants to see it. */
  const toTop = () => { if (running && scrollY > 0) scrollTo({ top: 0, behavior: 'instant' }); };

  function save() {
    const el = field.current!;
    if (document.activeElement === el && !cleanIdea(el.value)) {
      setHint(CAPTURE.empty);
      // `left`, because a transform would put the paper behind in front
      if (!calm()) card.current!.animate({ left: ['0', '-9px', '7px', '-4px', '0'] }, 400);
      return;
    }
    commit();
    el.blur();
    goTo('saved', () => toast(SAVED.toast, running ? { label: SAVED.view, run: () => goTo('project') } : undefined));
  }
  // Save was tapped before this was here. It counts, unless someone has scrolled or typed since.
  const early = useRef(true);
  useEffect(() => {
    if (!early.current || running !== isRunning()) return; // right after loading React doesn't know yet that the page runs
    early.current = false;
    const [words, y] = window.__tapped ?? [];
    if (words === field.current!.value && y === scrollY) save();
  });

  function onKeyDown(e: KeyboardEvent) {
    // Safari ends the word before it reports the Enter that ended it. 229 says that the keyboard still had it.
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    save();
  }
  function onInput() {
    const el = field.current!, caret = el.selectionStart;
    // Pasted lines and tabs: an idea is one line here, as it will be everywhere else
    if (/[\n\t]/.test(el.value)) {
      el.value = el.value.replace(/[\n\t]/g, ' ');
      el.setSelectionRange(caret, caret);
    }
    toTop();
    look();
    // Someone who stops typing is about to press Save. Standing still, the next scenes are in view, and they wait for it.
    clearTimeout(rest.current);
    const words = cleanIdea(el.value);
    if (words && isRunning()) rest.current = window.setTimeout(() => tell(words), 400);
  }
  function onBlur() {
    const el = field.current!;
    if (!cleanIdea(el.value)) el.value = '';
    look();
    resume(3200);
  }
  function onMic(e: MouseEvent<HTMLAnchorElement>) {
    if (calm() || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    void floodToVoice(e.currentTarget, css.flood);
  }

  return (
    <Scene name="capture" className={`${css.capture} ${awake ? 'awake' : ''}`}>
      <div
        ref={card} className={`paper-behind t-idea ${css.card}`} data-hero onFocus={toTop}
        onClick={e => { if (!(e.target as Element).closest('a, button, label')) field.current!.focus(); }}
      >
        <label htmlFor="idea">{CAPTURE.label}</label>
        <div className={css.space}>
          <textarea
            ref={field} id="idea" className="needs-js" maxLength={IDEA_MAX} rows={1} placeholder=" " autoComplete="off" enterKeyHint="done" aria-describedby="idea-hint" dir="auto"
            onFocus={() => { examples.pause(); look(); }} onBlur={onBlur} onInput={onInput} onKeyDown={onKeyDown}
          />
          <p className={css.example} dir="auto" aria-hidden="true"><span ref={typed}>{EXAMPLES[0]}</span><i className="caret" /></p>
          <div ref={mirror} className={css.mirror} dir="auto" data-mirror aria-hidden="true">{EXAMPLES[0]}</div>
        </div>
        <div className={css.tools}>
          <a href="#photo" aria-label={CAPTURE.photo}><Icon name="image" /></a>
          <span className="t-small" aria-hidden="true">{hint}</span>
          <span id="idea-hint" className="sr" aria-live="polite">{spoken}</span>
          {/* On mousedown the focus stays in the field, so an empty Save can say what is missing */}
          <Button size="save" className={`needs-js ${css.save}`} aria-disabled={off} onMouseDown={e => e.preventDefault()} onClick={save}>{CAPTURE.save}</Button>
        </div>
      </div>
      <div className={css.under}>
        <div className={css.what} data-sentence><h1 className="t-h1" tabIndex={-1}>{CAPTURE.h1}</h1><p className="t-lead">{CAPTURE.sentence}</p></div>
        <a className={`${css.mic} ${off ? css.full : ''}`} href="#voice" aria-label={CAPTURE.mic} data-mic onClick={onMic}>
          <span className={css.ring} /><span className={css.disc}><Icon name="microphone" /></span>
        </a>
        <Badge className={css.badge} />
      </div>
    </Scene>
  );
}
