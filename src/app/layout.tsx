
import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/header';
import { Toaster } from '@/components/ui/toaster';
import { OfflineIndicator } from '@/components/offline-indicator';
import { ServiceWorkerRegistrar } from '@/components/service-worker-registrar';
import { LanguageProvider } from '@/hooks/use-language';
import { LanguageToggle } from '@/components/language-toggle';


export const metadata: Metadata = {
  title: 'GrameenMed',
  description: 'Healthcare Reimagined',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
        <meta name="theme-color" content="#E0FFFF" />
      </head>
      <body className="font-body antialiased min-h-screen bg-background">
        <LanguageProvider>
          <ServiceWorkerRegistrar />
          <OfflineIndicator />
          <div className="relative flex min-h-dvh flex-col">
            <Header />
            <main className="flex-1 pt-10">{children}</main>
          </div>
          <LanguageToggle />
          <Toaster />
        </LanguageProvider>
      </body>
    </html>
  );
}
