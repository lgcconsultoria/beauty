import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'
import { getSession } from '../../../../lib/auth'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const minha = url.searchParams.get('minha') === '1'
  const q = url.searchParams.get('q')?.trim() || ''

  const where: Record<string, unknown> = { ativa: true }

  if (minha) {
    const session = await getSession()
    if (!session) return NextResponse.json({ success: false }, { status: 401 })
    where.empresaId = session.empresaId
    delete where.ativa
  }
  if (q) {
    where.OR = [
      { titulo: { contains: q, mode: 'insensitive' } },
      { descricao: { contains: q, mode: 'insensitive' } },
    ]
  }

  const ofertas = await prisma.oferta.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { empresa: { select: { id: true, razaoSocial: true } } },
    take: 100,
  })

  return NextResponse.json({ success: true, ofertas })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ success: false, message: 'Não autenticado.' }, { status: 401 })
  }

  try {
    const { titulo, descricao, precoCreditos } = await request.json()
    const preco = Number(precoCreditos)

    if (!titulo || !descricao || !Number.isFinite(preco) || preco <= 0) {
      return NextResponse.json(
        { success: false, message: 'Dados inválidos.' },
        { status: 400 }
      )
    }

    const oferta = await prisma.oferta.create({
      data: {
        empresaId: session.empresaId,
        titulo: String(titulo).slice(0, 120),
        descricao: String(descricao).slice(0, 1000),
        precoCreditos: Math.round(preco),
      },
    })
    return NextResponse.json({ success: true, oferta })
  } catch (error) {
    console.error('Erro ao criar oferta:', error)
    return NextResponse.json(
      { success: false, message: 'Erro ao criar oferta.' },
      { status: 500 }
    )
  }
}
