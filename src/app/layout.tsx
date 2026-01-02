// ===========================================
// ROOT LAYOUT
// ===========================================

import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { QueryProvider, Toaster } from '@/providers';
import { Header, Footer, CartDrawer } from '@/components/common';
import '@/app/globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'Mac Mobile | Premium Mobile Accessories',
    template: '%s | Mac Mobile',
  },
  description:
    'Discover premium mobile accessories, cases, chargers, and more. Shop the latest tech accessories with fast shipping and exceptional quality.',
  keywords: [
    'mobile accessories',
    'phone cases',
    'chargers',
    'tech accessories',
    'smartphone accessories',
    'wireless chargers',
    'screen protectors',
  ],
  authors: [{ name: 'Mac Mobile' }],
  creator: 'Mac Mobile',
  publisher: 'Mac Mobile',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Mac Mobile',
    title: 'Mac Mobile | Premium Mobile Accessories',
    description:
      'Discover premium mobile accessories, cases, chargers, and more.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Mac Mobile',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mac Mobile | Premium Mobile Accessories',
    description:
      'Discover premium mobile accessories, cases, chargers, and more.',
    images: ['/og-image.jpg'],
    creator: '@macmobile',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <QueryProvider>
          <div className="relative flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <CartDrawer />
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
