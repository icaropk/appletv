import './globals.css'
import { ReactNode } from 'react'
import Link from 'next/link'
import { auth } from '@/src/lib/auth'
import { SignOutButton } from '@/src/components/signout-btn'

export const metadata = {
  title: 'Área de Membros',
  description: 'Cursos com design estilo Apple TV',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await auth()
  const user = session?.user as any

  return (
    <html lang="pt-BR">
      <body className="min-h-screen">
        <header className="sticky top-0 z-50 backdrop-blur bg-bg/70">
          <div className="container-narrow py-4 flex items-center gap-6">
            <Link href="/" className="font-semibold text-xl tracking-tight">🎬 Meus Cursos</Link>
            <nav className="text-muted flex items-center gap-4 text-sm">
              <Link href="/dashboard">Início</Link>
              <Link href="/profile">Perfil</Link>
              {user?.role === 'ADMIN' && <Link href="/admin">Admin</Link>}
            </nav>
            <div className="ml-auto flex items-center gap-3 text-sm">
              {user ? (
                <>
                  <span className="text-muted hidden sm:block">Olá, {user.name}</span>
                  <SignOutButton />
                </>
              ) : (
                <Link className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15" href="/login">Entrar</Link>
              )}
            </div>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  )
}
