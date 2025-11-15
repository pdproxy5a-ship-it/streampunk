import './globals.css'

export const metadata = {
  title: 'NeonStream - Live Music Crawler',
  description: 'Advanced music streaming with real-time web crawling',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}