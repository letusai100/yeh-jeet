import './globals.css'
import React from 'react'
import Link from 'next/link'

export const metadata = {
  title: 'Let us Ai',
  description: 'Multi-tenant coaching portal'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className="min-h-dvh pb-16">
          <header className="p-3 border-b border-slate-800">
            <h1 className="text-lg font-semibold">Let us Ai</h1>
          </header>
          <main className="p-3">{children}</main>
          <footer className="p-3 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800">
            <span>© {new Date().getFullYear()} Let us Ai</span>
            <Link href="https://instagram.com/letusquestionlife" className="link" target="_blank">@letusquestionlife</Link>
          </footer>
        </div>
        <div className="fixed bottom-3 right-3 text-xs opacity-80">Let us Ai</div>
      </body>
    </html>
  )
}
