import { TextPage, textMetadata } from '@/components/site/TextPage';
import { TERMS } from '@/content/pages/terms';

export const metadata = textMetadata(TERMS);

export default function Terms() { return <TextPage page={TERMS} />; }
