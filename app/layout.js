import './globals.css'

export const metadata = {
  title: '1분 호흡법',
  description: '1분 동안 들숨 4초, 날숨 6초를 따라하며 진정해요.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}


