import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '../../../../../lib/prisma'
import { createSession } from '../../../../../lib/auth'

export async function POST(request: Request) {
  try {
    const { email, senha } = await request.json()
    if (!email || !senha) {
      return NextResponse.json(
        { success: false, message: 'Informe e-mail e senha.' },
        { status: 400 }
      )
    }

    const emailNorm = String(email).trim().toLowerCase()
    const empresa = await prisma.empresa.findUnique({ where: { email: emailNorm } })
    if (!empresa) {
      return NextResponse.json(
        { success: false, message: 'Credenciais inválidas.' },
        { status: 401 }
      )
    }

    const ok = await bcrypt.compare(senha, empresa.senhaHash)
    if (!ok) {
      return NextResponse.json(
        { success: false, message: 'Credenciais inválidas.' },
        { status: 401 }
      )
    }

    await createSession({ empresaId: empresa.id, email: empresa.email })

    return NextResponse.json({
      success: true,
      empresa: {
        id: empresa.id,
        razaoSocial: empresa.razaoSocial,
        email: empresa.email,
        saldoCreditos: empresa.saldoCreditos,
      },
    })
  } catch (error) {
    console.error('Erro no login:', error)
    return NextResponse.json(
      { success: false, message: 'Erro ao autenticar.' },
      { status: 500 }
    )
  }
}
