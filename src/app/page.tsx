import type { Metadata } from 'next';
import { EditorScreen } from '@/features/editor/EditorScreen';

export const metadata: Metadata = {
  title: 'Invoice studio',
  description: 'Type directly on the invoice paper, pick from 16 templates, and download a matching PDF.',
};

export default function HomePage() {
  return <EditorScreen />;
}
