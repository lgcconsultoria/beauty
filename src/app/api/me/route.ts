import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'
import { getSession } from '../../../../lib/auth'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ success: false }, { status: 401 })
  }
  const empresa = await prisma.empresa.findUnique({
    where: { id: session.empresaId },
    select: { id: true, razaoSocial: true, email: true, cnpj: true, saldoCreditos: true },
  })
  if (!empresa) {
    return NextResponse.json({ success: false }, { status: 401 })
  }
  return NextResponse.json({ success: true, empresa })
}
