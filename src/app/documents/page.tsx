import type { Metadata } from 'next';
import { DocumentsScreen } from '@/features/documents/DocumentsScreen';

export const metadata: Metadata = {
  title: 'Documents',
  description: 'Search invoices and quotes, track outstanding payments, download PDFs and send reminders.',
};

export default function DocumentsPage() {
  return <DocumentsScreen />;
}
