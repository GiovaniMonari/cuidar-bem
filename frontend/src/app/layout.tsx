import type { Metadata, Viewport } from 'next';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { CookieBanner } from '@/components/CookieBanner';
import { PWAInstallPrompt } from '@/components/PWAInstallPrompt';
import { RedesignNotice } from '@/components/RedesignNotice';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';
import { Inter_Tight } from 'next/font/google';
import { cn } from '@/lib/utils';

const interTight = Inter_Tight({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans' });
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.cuidarbem.services';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'CuidarBem',
  title: { default: 'CuidarBem | Encontre cuidadores de confiança', template: '%s | CuidarBem' },
  description: 'Plataforma para encontrar cuidadores, comparar perfis e conversar antes de contratar.',
  keywords: ['cuidador para idosos', 'cuidadores de confiança', 'enfermagem domiciliar', 'cuidador para pessoa com deficiência'],
  manifest: '/manifest.webmanifest',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'pt_BR', url: siteUrl, title: 'CuidarBem | Encontre cuidadores de confiança', description: 'Encontre cuidadores e compare perfis para escolher com mais clareza.', siteName: 'CuidarBem' },
  twitter: { card: 'summary_large_image', title: 'CuidarBem | Encontre cuidadores de confiança', description: 'Encontre cuidadores e compare perfis para escolher com mais clareza.' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 } },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'CuidarBem' },
  formatDetection: { telephone: false },
  icons: { icon: [{ url: '/icons/cuidarbem-mark.svg', type: 'image/svg+xml' }, { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' }, { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' }], apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }] },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#111312' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={cn('font-sans', interTight.variable)}>
      <body className="min-h-screen overflow-x-clip">
        <Providers>
          <RedesignNotice />
          <Navbar />
          <main>{children}</main>
          <PWAInstallPrompt />
          <CookieBanner />
          <Toaster position="top-center" richColors />
        </Providers>
      </body>
    </html>
  );
}
