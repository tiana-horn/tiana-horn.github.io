import type { Metadata } from 'next'
import { Bebas_Neue, Familjen_Grotesk, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const bebas = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bebas',
})

const familjen = Familjen_Grotesk({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-body',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'Tiana Horn — AI-powered websites, made with care',
  description:
    'Tiana Horn builds custom websites with AI and careful craft. A software engineer with 7 years of experience, pairing AI with taste to ship warm, personal sites in weeks.',
  icons: {
    icon: [
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon.ico', sizes: '48x48' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <link rel="manifest" href="/site.webmanifest" />
      <body
        className={`${bebas.variable} ${familjen.variable} ${jetbrainsMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
