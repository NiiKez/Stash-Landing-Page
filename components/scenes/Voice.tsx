import { VOICE } from '@/content/landing';
import black from './black.module.css';
import css from './Voice.module.css';
import { VoiceDemo } from './VoiceDemo';

export function Voice() {
  return (
    <section id="voice" className={`${black.black} ${css.scene}`} aria-labelledby="voice-title">
      <div className={css.words}>
        <h2 id="voice-title" className="t-voice">{VOICE.h2}</h2>
        <p className="t-lead">{VOICE.first}</p>
        <p className="t-lead">{VOICE.second}</p>
      </div>
      <VoiceDemo />
    </section>
  );
}
