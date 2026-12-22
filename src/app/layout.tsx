import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { DOCUMENT_CSS } from '@/features/templates/documentStyles';
import { AppProvider } from '@/features/app/AppProvider';
import { ToastViewport } from '@/features/app/ToastViewport';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'InvoiceFlow — Invoice and quote studio',
    template: '%s · InvoiceFlow',
  },
  description:
    'Make GST-ready invoices and quotations on paper. Type directly on the document, download a matching PDF, and email it to your client.',
  applicationName: 'InvoiceFlow',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'InvoiceFlow',
    title: 'InvoiceFlow — Invoice and quote studio',
    description:
      'Type on the paper, not a form. 16 invoice and quote templates, GST split, UPI QR, PDF download and branded email.',
    url: '/',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'InvoiceFlow invoice studio on a desk' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'InvoiceFlow — Invoice and quote studio',
    description: 'Make invoices on the paper and email them in under two minutes.',
    images: ['/og.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#E4E8EF' },
    { media: '(prefers-color-scheme: dark)', color: '#0D1422' },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('invoiceflow:v1:theme')||'light';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link
          rel="preload"
          href="/fonts/hanken-grotesk-01.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <style dangerouslySetInnerHTML={{ __html: DOCUMENT_CSS }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-panel focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
        >
          Skip to main content
        </a>
        <AppProvider>
          {children}
          <ToastViewport />
        </AppProvider>
      </body>
    </html>
  );
}
