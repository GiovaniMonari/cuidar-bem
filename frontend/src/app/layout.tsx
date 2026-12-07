import type { Metadata, Viewport } from 'next';
import { Providers } from '@/components/Providers';
import { Navbar } from '@/components/Navbar';
import { CookieBanner } from '@/components/CookieBanner';
import { PWAInstallPrompt } from '@/components/PWAInstallPrompt';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import { cn } from "@/lib/utils";

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.cuidarbem.services';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'CuidarBem',
  title: {
    default: 'CuidarBem | Encontre cuidadores de confiança',
    template: '%s | CuidarBem',
  },
  description:
    'Plataforma para encontrar cuidadores qualificados, profissionais de enfermagem e apoio para idosos e pessoas com deficiência.',
  keywords: [
    'cuidador para idosos',
    'cuidadores de confiança',
    'enfermagem domiciliar',
    'cuidador para pessoa com deficiência',
    'plataforma de cuidado familiar',
  ],
  manifest: '/manifest.webmanifest',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: siteUrl,
    title: 'CuidarBem | Encontre cuidadores de confiança',
    description:
      'Conectamos famílias a cuidadores qualificados para oferecer segurança, acolhimento e qualidade de vida.',
    siteName: 'CuidarBem',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CuidarBem | Encontre cuidadores de confiança',
    description:
      'Plataforma confiável para encontrar cuidadores qualificados para idosos e pessoas com deficiência.',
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
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'CuidarBem',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
<<<<<<< HEAD
  maximumScale: 1,
  themeColor: '#2a7d6a',
=======
  viewportFit: 'cover',
  themeColor: '#2563eb',
>>>>>>> db5c5e72aca26033211bb04d5c59cd7bb70894b6
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
<<<<<<< HEAD
    <html lang="pt-BR" className={cn("font-sans", jakarta.variable, fraunces.variable)}>
      <body className="min-h-screen bg-background text-foreground antialiased">
=======
    <html lang="pt-BR" className={cn("font-sans", inter.variable)}>
      <body className="min-h-screen overflow-x-clip">
>>>>>>> db5c5e72aca26033211bb04d5c59cd7bb70894b6
        <Providers>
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
