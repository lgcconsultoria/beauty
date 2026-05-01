import { redirect } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '../../../lib/prisma'
import { getSession } from '../../../lib/auth'
import LogoutButton from './LogoutButton'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/entrar')

  const empresa = await prisma.empresa.findUnique({
    where: { id: session.empresaId },
    select: { id: true, razaoSocial: true, saldoCreditos: true },
  })
  if (!empresa) redirect('/entrar')

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/app" className="font-bold text-lg">
            Permuta<span className="text-pink-600">Multi</span>
          </Link>
          <nav className="hidden md:flex gap-5 text-sm">
            <Link href="/app" className="hover:text-pink-600">Carteira</Link>
            <Link href="/app/marketplace" className="hover:text-pink-600">Marketplace</Link>
            <Link href="/app/minhas-ofertas" className="hover:text-pink-600">Minhas ofertas</Link>
            <Link href="/app/extrato" className="hover:text-pink-600">Extrato</Link>
          </nav>
          <div className="flex items-center gap-3">
            <div className="text-right text-sm hidden sm:block">
              <div className="font-medium leading-tight">{empresa.razaoSocial}</div>
              <div className="text-pink-600 font-semibold">UP$ {empresa.saldoCreditos.toLocaleString('pt-BR')}</div>
            </div>
            <LogoutButton />
          </div>
        </div>
        <nav className="md:hidden border-t">
          <div className="max-w-6xl mx-auto px-4 py-2 flex gap-4 text-sm overflow-x-auto">
            <Link href="/app">Carteira</Link>
            <Link href="/app/marketplace">Marketplace</Link>
            <Link href="/app/minhas-ofertas">Minhas ofertas</Link>
            <Link href="/app/extrato">Extrato</Link>
          </div>
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
