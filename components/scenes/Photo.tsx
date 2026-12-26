import { PHOTO } from '@/content/landing';
import black from './black.module.css';
import css from './Photo.module.css';

export function Photo() {
  return (
    <section id="photo" className={`${black.black} ${css.scene}`} aria-labelledby="photo-title">
      <figure><img src="/napkin.webp" width={2000} height={1250} alt={PHOTO.alt} loading="lazy" decoding="async" /></figure>
      <div className={css.words}>
        <h2 id="photo-title" className="t-napkin">{PHOTO.h2}</h2>
        <p className="t-lead">{PHOTO.sentence}</p>
      </div>
    </section>
  );
}
