import type { Metadata } from 'next';
import { ClientsScreen } from '@/features/clients/ClientsScreen';

export const metadata: Metadata = {
  title: 'Clients',
  description: 'Save repeat clients with their email, address and GSTIN for faster invoices.',
};

export default function ClientsPage() {
  return <ClientsScreen />;
}
