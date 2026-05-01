import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'
import { getSession } from '../../../../lib/auth'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ success: false }, { status: 401 })

  const transacoes = await prisma.transacao.findMany({
    where: {
      OR: [
        { deEmpresaId: session.empresaId },
        { paraEmpresaId: session.empresaId },
      ],
    },
    orderBy: { createdAt: 'desc' },
    include: {
      deEmpresa: { select: { id: true, razaoSocial: true } },
      paraEmpresa: { select: { id: true, razaoSocial: true } },
      oferta: { select: { id: true, titulo: true } },
    },
    take: 200,
  })

  return NextResponse.json({ success: true, transacoes, empresaId: session.empresaId })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ success: false, message: 'Não autenticado.' }, { status: 401 })
  }

  try {
    const { ofertaId } = await request.json()
    const id = Number(ofertaId)
    if (!Number.isFinite(id)) {
      return NextResponse.json({ success: false, message: 'Oferta inválida.' }, { status: 400 })
    }

    const result = await prisma.$transaction(async (tx) => {
      const oferta = await tx.oferta.findUnique({ where: { id } })
      if (!oferta || !oferta.ativa) {
        throw new Error('OFERTA_INDISPONIVEL')
      }
      if (oferta.empresaId === session.empresaId) {
        throw new Error('PROPRIA_OFERTA')
      }

      const comprador = await tx.empresa.findUnique({ where: { id: session.empresaId } })
      if (!comprador) throw new Error('UNAUTHORIZED')
      if (comprador.saldoCreditos < oferta.precoCreditos) {
        throw new Error('SALDO_INSUFICIENTE')
      }

      await tx.empresa.update({
        where: { id: comprador.id },
        data: { saldoCreditos: { decrement: oferta.precoCreditos } },
      })
      await tx.empresa.update({
        where: { id: oferta.empresaId },
        data: { saldoCreditos: { increment: oferta.precoCreditos } },
      })

      const transacao = await tx.transacao.create({
        data: {
          deEmpresaId: comprador.id,
          paraEmpresaId: oferta.empresaId,
          ofertaId: oferta.id,
          valorCreditos: oferta.precoCreditos,
          descricao: `Compra: ${oferta.titulo}`,
        },
      })
      return transacao
    })

    return NextResponse.json({ success: true, transacao: result })
  } catch (error) {
    const code = error instanceof Error ? error.message : 'ERRO'
    const map: Record<string, { status: number; message: string }> = {
      OFERTA_INDISPONIVEL: { status: 404, message: 'Oferta indisponível.' },
      PROPRIA_OFERTA: { status: 400, message: 'Você não pode comprar sua própria oferta.' },
      SALDO_INSUFICIENTE: { status: 400, message: 'Saldo de créditos insuficiente.' },
      UNAUTHORIZED: { status: 401, message: 'Não autenticado.' },
    }
    const r = map[code]
    if (r) {
      return NextResponse.json({ success: false, message: r.message }, { status: r.status })
    }
    console.error('Erro na transação:', error)
    return NextResponse.json(
      { success: false, message: 'Erro ao processar transação.' },
      { status: 500 }
    )
  }
}
