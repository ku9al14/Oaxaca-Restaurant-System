import React from "react"
import type { Metadata } from 'next'
import { Playfair_Display, Lato } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { BasketProvider } from '@/contexts/BasketContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { BasketDrawer } from '@/components/basket/BasketDrawer'
import { ChatbotWidget } from '@/components/ChatbotWidget'
import './globals.css'

const _playfair = Playfair_Display({ subsets: ["latin"], weight: ['400', '500', '600', '700'] });
const _lato = Lato({ subsets: ["latin"], weight: ['300', '400', '700'] });

export const metadata: Metadata = {
  title: 'Oaxaca | Authentic Mexican Restaurant',
  description: 'Experience authentic Mexican cuisine at Oaxaca. Traditional recipes, fresh ingredients, and warm hospitality since 1926.',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        <AuthProvider>
          <BasketProvider>
            {children}
            <BasketDrawer />
          </BasketProvider>
          <ChatbotWidget />
        </AuthProvider>
        <Analytics />
        <Toaster />
      </body>
    </html>
  )
}
