import { TextPage, textMetadata } from '@/components/site/TextPage';
import { SUPPORT } from '@/content/pages/support';

export const metadata = textMetadata(SUPPORT);

export default function Support() { return <TextPage page={SUPPORT} />; }
