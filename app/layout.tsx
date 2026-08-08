import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Noto_Sans_Arabic } from 'next/font/google'
import { LanguageProvider } from '@/components/language-provider'
import { ThemeProvider } from '@/components/theme-provider'
import { PwaProvider } from '@/components/pwa/pwa-provider'
import './globals.css'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const notoArabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic' })

export const metadata: Metadata = {
  title: 'FPL Pulse — Fantasy Premier League Companion',
  description:
    'Connect your Fantasy Premier League Team ID to see live points, overall rank, pitch formation, fixture difficulty matrix, player recommendations, and mini-league rivalries.',
  generator: 'v0.app',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'FPL Pulse',
  },
  icons: {
    icon: [
      {
        url: '/icon-192.svg',
        type: 'image/svg+xml',
      },
      {
        url: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#37003c' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1623' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} lang-ar bg-background`}
    >
      <body className="font-sans antialiased">
        <LanguageProvider>
          <ThemeProvider>
            <PwaProvider>{children}</PwaProvider>
          </ThemeProvider>
        </LanguageProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
