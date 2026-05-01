import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '../../../../../lib/prisma'
import { createSession } from '../../../../../lib/auth'

const CREDITO_BOAS_VINDAS = 100

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { razaoSocial, cnpj, email, senha } = body

    if (!razaoSocial || !cnpj || !email || !senha) {
      return NextResponse.json(
        { success: false, message: 'Preencha todos os campos.' },
        { status: 400 }
      )
    }
    if (String(senha).length < 6) {
      return NextResponse.json(
        { success: false, message: 'A senha deve ter pelo menos 6 caracteres.' },
        { status: 400 }
      )
    }

    const cnpjNorm = String(cnpj).replace(/\D/g, '')
    const emailNorm = String(email).trim().toLowerCase()

    const existente = await prisma.empresa.findFirst({
      where: { OR: [{ email: emailNorm }, { cnpj: cnpjNorm }] },
    })
    if (existente) {
      return NextResponse.json(
        { success: false, message: 'CNPJ ou e-mail já cadastrado.' },
        { status: 409 }
      )
    }

    const senhaHash = await bcrypt.hash(senha, 10)

    const empresa = await prisma.empresa.create({
      data: {
        razaoSocial,
        cnpj: cnpjNorm,
        email: emailNorm,
        senhaHash,
        saldoCreditos: CREDITO_BOAS_VINDAS,
      },
    })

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
    console.error('Erro no cadastro:', error)
    return NextResponse.json(
      { success: false, message: 'Erro ao cadastrar empresa.' },
      { status: 500 }
    )
  }
}
