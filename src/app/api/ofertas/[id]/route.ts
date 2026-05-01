import { NextResponse } from 'next/server'
import { prisma } from '../../../../../lib/prisma'
import { getSession } from '../../../../../lib/auth'

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ success: false }, { status: 401 })
  }

  const { id } = await context.params
  const ofertaId = Number(id)
  if (!Number.isFinite(ofertaId)) {
    return NextResponse.json({ success: false }, { status: 400 })
  }

  const oferta = await prisma.oferta.findUnique({ where: { id: ofertaId } })
  if (!oferta || oferta.empresaId !== session.empresaId) {
    return NextResponse.json({ success: false }, { status: 404 })
  }

  await prisma.oferta.update({
    where: { id: ofertaId },
    data: { ativa: false },
  })

  return NextResponse.json({ success: true })
}
