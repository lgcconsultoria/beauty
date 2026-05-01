import Link from 'next/link'
import { prisma } from '../../../lib/prisma'
import { requireSession } from '../../../lib/auth'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const session = await requireSession()

  const [empresa, ofertasAtivas, ultimas] = await Promise.all([
    prisma.empresa.findUniqueOrThrow({
      where: { id: session.empresaId },
      select: { razaoSocial: true, saldoCreditos: true, cnpj: true },
    }),
    prisma.oferta.count({ where: { empresaId: session.empresaId, ativa: true } }),
    prisma.transacao.findMany({
      where: {
        OR: [
          { deEmpresaId: session.empresaId },
          { paraEmpresaId: session.empresaId },
        ],
      },
      include: {
        deEmpresa: { select: { razaoSocial: true } },
        paraEmpresa: { select: { razaoSocial: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ])

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl shadow-custom p-6">
        <p className="text-sm text-gray-500">Saldo da carteira</p>
        <div className="flex items-baseline gap-3 mt-1">
          <span className="text-4xl font-bold text-pink-600">
            UP$ {empresa.saldoCreditos.toLocaleString('pt-BR')}
          </span>
          <span className="text-gray-400 text-sm">1 UP$ = R$ 1,00</span>
        </div>
        <p className="text-gray-500 text-sm mt-2">{empresa.razaoSocial} • CNPJ {empresa.cnpj}</p>
      </section>

      <section className="grid sm:grid-cols-3 gap-4">
        <Link
          href="/app/marketplace"
          className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition"
        >
          <div className="text-pink-600 font-semibold">Marketplace</div>
          <p className="text-sm text-gray-500 mt-1">
            Encontre produtos e serviços para gastar seus créditos.
          </p>
        </Link>
        <Link
          href="/app/minhas-ofertas"
          className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition"
        >
          <div className="text-pink-600 font-semibold">Minhas ofertas</div>
          <p className="text-sm text-gray-500 mt-1">
            {ofertasAtivas} oferta(s) ativa(s). Cadastre novas para gerar créditos.
          </p>
        </Link>
        <Link
          href="/app/extrato"
          className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition"
        >
          <div className="text-pink-600 font-semibold">Extrato</div>
          <p className="text-sm text-gray-500 mt-1">
            Veja todas as suas movimentações em UP$.
          </p>
        </Link>
      </section>

      <section className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-semibold mb-3">Últimas movimentações</h2>
        {ultimas.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhuma movimentação ainda.</p>
        ) : (
          <ul className="divide-y">
            {ultimas.map((t) => {
              const recebido = t.paraEmpresaId === session.empresaId
              return (
                <li key={t.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{t.descricao}</div>
                    <div className="text-xs text-gray-500">
                      {recebido
                        ? `de ${t.deEmpresa.razaoSocial}`
                        : `para ${t.paraEmpresa.razaoSocial}`}{' '}
                      • {new Date(t.createdAt).toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <div
                    className={`font-semibold ${
                      recebido ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {recebido ? '+' : '-'} UP$ {t.valorCreditos.toLocaleString('pt-BR')}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
