'use client';

import { useEffect, useRef, useState } from 'react';

/** The caret after the last word. Each time it comes into view it blinks four times (4.4 s), then it rests. */
export function NextCaret() {
  const caret = useRef<HTMLElement>(null);
  const blinks = useRef(0);
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    if (!caret.current) return;
    const view = new IntersectionObserver(([entry]) => { blinks.current = 0; setAwake(entry.isIntersecting); }, { threshold: 1 });
    view.observe(caret.current);
    return () => view.disconnect();
  }, []);

  return (
    <span className={awake ? 'awake' : undefined} aria-hidden="true">
      <i ref={caret} className="caret" onAnimationIteration={() => { if (++blinks.current === 4) setAwake(false); }} />
    </span>
  );
}
