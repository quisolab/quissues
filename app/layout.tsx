import type { Metadata, Viewport } from 'next';
import '@fontsource/michroma/400.css';
import '@fontsource/outfit/300.css';
import '@fontsource/outfit/500.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/jetbrains-mono/400.css';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://quissues.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Quissues — falhas reais de quem desenvolve com IA',
  description:
    'Erros e falhas de segurança comuns em apps feitos com Lovable, Cursor, Bolt e Claude Code — com teste rápido, correção e prompt pronto para colar na sua IA.',
  openGraph: {
    title: 'Quissues — falhas reais de quem desenvolve com IA',
    description: 'Teste, correção e prompt pronto para os erros que a IA coloca no seu app.',
    url: siteUrl,
    siteName: 'Quissues',
    locale: 'pt_BR',
    type: 'website',
  },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: '#1A1A1A',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning vale só para os atributos desta tag: extensões como o LanguageTool
    // alteram o <html> antes do React carregar.
    <html lang="pt-BR" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
