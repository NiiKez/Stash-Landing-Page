import css from './app-ui.module.css';

/** Progress: one bar per part. `label` is for screen readers, the bars are not. */
export function Segments({ parts, thick, label, className = '' }: { parts: readonly boolean[]; thick?: boolean; label?: string; className?: string }) {
  return (
    <>
      <span className={`${css.segs} ${thick ? css.thick : ''} ${className}`} aria-hidden="true">
        {parts.map((on, i) => <i key={i} className={on ? css.on : undefined} />)}
      </span>
      {label && <span className="sr">{label}</span>}
    </>
  );
}
