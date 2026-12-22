import type { Metadata } from 'next';
import { SettingsScreen } from '@/features/settings/SettingsScreen';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Set your business details, payment info, logo, theme and email setup.',
};

export default function SettingsPage() {
  return <SettingsScreen />;
}
