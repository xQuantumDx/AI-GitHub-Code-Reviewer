import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Quantum Code Reviewer | AI-Powered GitHub Code Review Platform',
  description: 'Analyze repositories, review pull requests, generate documentation, and improve code quality with AI-powered insights.',
  keywords: ['code review', 'AI', 'GitHub', 'pull request', 'documentation', 'code quality', 'repository analysis'],
  authors: [{ name: 'Quantum Code Reviewer' }],
  creator: 'Quantum Code Reviewer',
  publisher: 'Quantum Code Reviewer',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://quantumcodereviewer.com',
    siteName: 'Quantum Code Reviewer',
    title: 'Quantum Code Reviewer | AI-Powered GitHub Code Review Platform',
    description: 'Analyze repositories, review pull requests, generate documentation, and improve code quality with AI-powered insights.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Quantum Code Reviewer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quantum Code Reviewer | AI-Powered GitHub Code Review Platform',
    description: 'Analyze repositories, review pull requests, generate documentation, and improve code quality with AI-powered insights.',
    images: ['/og-image.png'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}