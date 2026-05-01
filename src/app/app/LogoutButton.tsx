'use client'

import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/entrar')
    router.refresh()
  }
  return (
    <button
      onClick={logout}
      className="text-sm border rounded-lg px-3 py-1.5 hover:bg-gray-100"
    >
      Sair
    </button>
  )
}
