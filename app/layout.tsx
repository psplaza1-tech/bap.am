import type { Metadata } from 'next'
import { Inter, Noto_Sans_Armenian, Playfair_Display } from 'next/font/google'
import './globals.css'

// Font configuration
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })
const notoSans = Noto_Sans_Armenian({ subsets: ['armenian'], variable: '--font-armenian', display: 'swap' })
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'StudentBiz Ecosystem',
  description: 'Ազգային ուսանողական ձեռներեցության էկոհամակարգ՝ կրթություն, գործընկերություն և նորարարություն։',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="hy" className="scroll-smooth">
      <body className={`${inter.variable} ${notoSans.variable} ${playfair.variable} bg-gray-50 text-gray-900`}>
        {children}
      </body>
    </html>
  )
}
