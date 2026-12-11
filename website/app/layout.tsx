import type { Metadata } from 'next'
import { Caveat, Inter, Nunito } from 'next/font/google'
import { MotionProvider } from './motion'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-body' })
const nunito = Nunito({ subsets: ['latin'], weight: ['800', '900'], variable: '--font-display' })
const caveat = Caveat({ subsets: ['latin'], weight: ['600'], variable: '--font-hand' })

export const metadata: Metadata = {
  title: 'Clovars: time tracking for small teams',
  description:
    'Open-source desktop app for teams to track work hours by project and see where the time goes.',
  icons: { icon: '/logo.png' }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${nunito.variable} ${caveat.variable}`}>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  )
}
