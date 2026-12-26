'use client';

import { Button } from '@/components/site/Button';
import { Icon } from '@/components/site/Icon';
import { exportText } from '@/content/export';
import { EXPORT } from '@/content/landing';
import { copyText } from '@/lib/copy';
import { useIdea } from '@/lib/idea';
import { toast } from '@/lib/toast';

/** Always copies the whole text, also where the sheet shows only its beginning. It ends with a line break, like the app's file. */
export function CopyButton() {
  const { idea, done } = useIdea();
  const copy = async () => toast(await copyText(`${exportText(idea, done)}\n`) ? EXPORT.copied : EXPORT.blocked);
  return <Button size="copy" onClick={copy}><Icon name="copy" />{EXPORT.button}</Button>;
}
