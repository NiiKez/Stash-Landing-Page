'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { toastStore } from '@/lib/toast';
import css from './Toast.module.css';

/** Drops in from the top, on phones up from the lower edge. Stays 2.5 s, 5 s with an action; the time stands still while it is hovered or has the focus. */
export function Toast() {
  const message = useSyncExternalStore(toastStore.subscribe, toastStore.get, () => null);
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState(false);
  const left = useRef(0), over = useRef(false);
  const point = (on: boolean) => { over.current = on; setHeld(on); };

  useEffect(() => {
    if (!message) return;
    left.current = message.action ? 5000 : 2500;
    setHeld(over.current); // the pointer may still be there from the one before
    setOpen(true);
  }, [message]);

  useEffect(() => {
    if (!open || held) return;
    const from = performance.now();
    const timer = setTimeout(() => setOpen(false), left.current);
    return () => { clearTimeout(timer); left.current = Math.max(400, left.current - (performance.now() - from)); };
  }, [open, held, message]);

  return (
    <div
      className={`${css.place} ${open ? css.on : ''}`}
      onPointerEnter={() => point(true)} onPointerLeave={() => point(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
    >
      <div className={css.toast} role="status" aria-live="polite">
        {message && <span>{message.text}</span>}
        {message?.action && <button type="button" onClick={() => { setOpen(false); message.action?.run(); }}>{message.action.label}</button>}
      </div>
    </div>
  );
}
