import './globals.css';
import type { Metadata, Viewport } from 'next';

import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ThemeProvider, ThemeScript } from '../components/ThemeProvider';
import { ToastProvider } from '../components/Toast';
import { toJsonLd } from '../lib/json-ld';
import {
  BRAND_DEFAULT_DESCRIPTION,
  BRAND_DESCRIPTOR,
  BRAND_NAME,
  BRAND_OG_IMAGE,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  canonicalUrl,
  getSiteUrl,
} from '../lib/seo';
import { SessionProvider } from '../lib/session';

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#004aad' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1222' },
  ],
};

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
    template: `%s | ${BRAND_NAME}`,
  },
  description: BRAND_DEFAULT_DESCRIPTION,
  metadataBase: new URL(siteUrl),
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { 'msvalidate.01': bingVerification } } : {}),
        },
      }
    : {}),
  openGraph: {
    title: `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
    description: BRAND_DEFAULT_DESCRIPTION,
    type: 'website',
    siteName: BRAND_NAME,
    locale: 'en_KE',
    images: [
      {
        url: canonicalUrl(BRAND_OG_IMAGE),
        alt: `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
    description: BRAND_DEFAULT_DESCRIPTION,
    images: [canonicalUrl(BRAND_OG_IMAGE)],
  },
  icons: {
    icon: '/jb-logo.png',
    apple: '/jb-logo.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebsiteJsonLd();

  return (
    <html lang="en-KE" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(websiteJsonLd) }} />
        <a href="#main-content" className="visually-hidden">
          Skip to main content
        </a>
        <ThemeProvider>
          <ToastProvider>
            <SessionProvider>
              <Header />
              <div id="main-content" tabIndex={-1}>{children}</div>
              <Footer />
            </SessionProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
