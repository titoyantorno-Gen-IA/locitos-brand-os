import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Locitos Brand OS',
  description: 'Sistema diario para crear campañas visuales y piezas consistentes para Locitos.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
