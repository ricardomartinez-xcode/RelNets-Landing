import type { Metadata, Viewport } from 'next';
import { PublicShell } from '@/components/public/PublicShell';
import './globals.css';

const themeInitScript = `(function(){try{var m=localStorage.getItem('relnet-theme')||'system';if(m!=='light'&&m!=='dark')m='system';var t=m==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;var r=document.documentElement;r.dataset.theme=t;r.dataset.themeMode=m;}catch(e){var r=document.documentElement;r.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';r.dataset.themeMode='system';}})();`;

export const metadata: Metadata = {
  metadataBase: new URL('https://relnets.com'),
  title: 'RelNets | Soluciones digitales para negocios',
  description: 'Diseñamos sitios web profesionales, sistemas de citas, automatizaciones, sistemas administrativos y asistentes de IA para negocios en México.',
  keywords: ['RelNets', 'diseño web', 'páginas web', 'sistemas de citas', 'automatización', 'sistemas administrativos', 'chatbots', 'inteligencia artificial', 'México'],
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/relnets-mark.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', type: 'image/x-icon' }],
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
    { media: '(prefers-color-scheme: light)', color: '#F8F8FF' },
    { media: '(prefers-color-scheme: dark)', color: '#080B28' },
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
