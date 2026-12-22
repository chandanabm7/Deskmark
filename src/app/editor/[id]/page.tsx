import type { Metadata } from 'next';
import { EditorScreen } from '@/features/editor/EditorScreen';

export const metadata: Metadata = {
  title: 'Editor',
  description: 'Edit your invoice or quotation on the paper.',
};

export default async function EditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { id } = await params;
  const { type } = await searchParams;
  return (
    <EditorScreen
      docId={id}
      createType={id === 'new' ? (type === 'quote' ? 'quote' : 'invoice') : undefined}
    />
  );
}
