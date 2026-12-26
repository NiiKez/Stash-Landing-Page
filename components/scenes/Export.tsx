import { Shot } from '@/components/app-ui/Screen';
import { EXPORT } from '@/content/landing';
import { CopyButton } from './CopyButton';
import css from './Export.module.css';
import { ExportSheet } from './ExportSheet';

export function Export() {
  return (
    <section className={css.export} aria-labelledby="export-h">
      <div className={css.say}>
        <h2 id="export-h" className="t-handover">{EXPORT.h2}</h2>
        <div className={css.rest}>
          <p className="t-lead">{EXPORT.sentence}</p>
          <div className="needs-js"><CopyButton /></div>
          <p className={css.small}>{EXPORT.small}</p>
        </div>
      </div>
      <Shot name="export" sizes="(max-width: 1180px) 370px, 30vw" className={css.screen} />
      <ExportSheet />
    </section>
  );
}
