import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  title: {
    default: 'BPL Shop — Official Baseball League Merchandise',
    template: '%s | BPL Shop',
  },
  description:
    'Shop official baseball league merchandise. Premium jerseys, caps, and apparel for every team. Pre-order exclusive drops before they sell out.',
  keywords: ['baseball', 'merchandise', 'preorder', 'sports', 'jerseys', 'BPL', 'baseball league'],
  authors: [{ name: 'BPL Shop' }],
  creator: 'BPL Shop',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'BPL Shop',
    title: 'BPL Shop — Official Baseball League Merchandise',
    description:
      'Shop official baseball league merchandise. Premium jerseys, caps, and apparel for every team.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'BPL Shop',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BPL Shop — Official Baseball League Merchandise',
    description:
      'Shop official baseball league merchandise. Premium jerseys, caps, and apparel for every team.',
    images: ['/og-image.jpg'],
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
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1117' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <TooltipProvider delay={300}>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </TooltipProvider>
      </body>
    </html>
  );
}
