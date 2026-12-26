import { TextPage, textMetadata } from '@/components/site/TextPage';
import { IMPRESSUM } from '@/content/pages/impressum';

export const metadata = textMetadata(IMPRESSUM);

export default function Impressum() { return <TextPage page={IMPRESSUM} />; }
