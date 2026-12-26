import { TextPage, textMetadata } from '@/components/site/TextPage';
import { PRIVACY } from '@/content/pages/privacy';

export const metadata = textMetadata(PRIVACY);

export default function Privacy() { return <TextPage page={PRIVACY} />; }
