import { TextPage, textMetadata } from '@/components/site/TextPage';
import { DELETE_ACCOUNT } from '@/content/pages/delete-account';

export const metadata = textMetadata(DELETE_ACCOUNT);

export default function DeleteAccount() { return <TextPage page={DELETE_ACCOUNT} />; }
