import { prisma } from '../../../../lib/prisma'
import { requireSession } from '../../../../lib/auth'

export const dynamic = 'force-dynamic'

export default async function ExtratoPage() {
  const session = await requireSession()
  const transacoes = await prisma.transacao.findMany({
    where: {
      OR: [
        { deEmpresaId: session.empresaId },
        { paraEmpresaId: session.empresaId },
      ],
    },
    include: {
      deEmpresa: { select: { razaoSocial: true } },
      paraEmpresa: { select: { razaoSocial: true } },
      oferta: { select: { titulo: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Extrato</h1>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {transacoes.length === 0 ? (
          <p className="text-gray-500 text-sm p-6">Nenhuma movimentação.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Descrição</th>
                <th className="px-4 py-3">Contraparte</th>
                <th className="px-4 py-3 text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {transacoes.map((t) => {
                const recebido = t.paraEmpresaId === session.empresaId
                const contraparte = recebido
                  ? t.deEmpresa.razaoSocial
                  : t.paraEmpresa.razaoSocial
                return (
                  <tr key={t.id}>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(t.createdAt).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3">{t.descricao}</td>
                    <td className="px-4 py-3">{contraparte}</td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${
                        recebido ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {recebido ? '+' : '-'} UP$ {t.valorCreditos.toLocaleString('pt-BR')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
