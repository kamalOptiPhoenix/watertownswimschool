import type { Metadata } from 'next'
import React from 'react'

import './styles.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
  title: { default: 'Water Town Swim School', template: '%s' },
  description: 'Swim lessons for babies, kids and adults with a USA curriculum and small classes.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        {/* Header and Footer components are built in the page-rebuild phase, from the site audit. */}
        <main id="main">{children}</main>
      </body>
    </html>
  )
}
