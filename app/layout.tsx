import type { Metadata, Viewport } from 'next';
import { PublicShell } from '@/components/public/PublicShell';
import './globals.css';

const themeInitScript = `(function(){try{var m=localStorage.getItem('relnet-theme')||'dark';var t=m==='light'?'light':'dark';var r=document.documentElement;r.dataset.theme=t;r.dataset.themeMode=m;}catch(e){var r=document.documentElement;r.dataset.theme='dark';r.dataset.themeMode='dark';}})();`;

export const metadata: Metadata = {
  metadataBase: new URL('https://relnets.com'),
  title: 'RelNets | Soluciones digitales para negocios',
  description: 'Diseñamos sitios web profesionales, sistemas de citas, automatizaciones, sistemas administrativos y asistentes de IA para negocios en México.',
  keywords: ['RelNets', 'diseño web', 'páginas web', 'sistemas de citas', 'automatización', 'sistemas administrativos', 'chatbots', 'inteligencia artificial', 'México'],
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }, { url: '/relnets-mark.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'RelNets | Soluciones digitales para negocios',
    description: 'Sitios web, sistemas y automatizaciones que ayudan a tu negocio a funcionar mejor.',
    url: 'https://relnets.com',
    siteName: 'RelNets',
    locale: 'es_MX',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RelNets',
    description: 'Sitios web, sistemas y automatizaciones que ayudan a tu negocio a funcionar mejor.',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F8FD' },
    { media: '(prefers-color-scheme: dark)', color: '#07142E' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
