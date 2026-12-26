import { NOTE, WORD_COUNT } from '@/content/project';
import css from './app-ui.module.css';

/** Straight on the page, no card */
export function Note() {
  return (
    <div className={css.note}>
      {NOTE.map((block, i) => (block.type === 'p' ? <p key={i}>{block.text}</p> : <ul key={i}>{block.items.map(item => <li key={item}>{item}</li>)}</ul>))}
      <p className={css.words}>{WORD_COUNT}</p>
    </div>
  );
}
