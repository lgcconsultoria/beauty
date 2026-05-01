'use client'

import { useEffect, useState } from 'react'

type Oferta = {
  id: number
  titulo: string
  descricao: string
  precoCreditos: number
  ativa: boolean
}

export default function MinhasOfertasPage() {
  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [form, setForm] = useState({ titulo: '', descricao: '', precoCreditos: '' })
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  async function carregar() {
    setLoading(true)
    const res = await fetch('/api/ofertas?minha=1')
    const data = await res.json()
    setOfertas(data.ofertas || [])
    setLoading(false)
  }

  useEffect(() => {
    carregar()
  }, [])

  async function criar(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    const res = await fetch('/api/ofertas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo: form.titulo,
        descricao: form.descricao,
        precoCreditos: Number(form.precoCreditos),
      }),
    })
    const data = await res.json()
    if (!data.success) {
      setErro(data.message || 'Erro ao cadastrar.')
      return
    }
    setForm({ titulo: '', descricao: '', precoCreditos: '' })
    carregar()
  }

  async function desativar(id: number) {
    await fetch(`/api/ofertas/${id}`, { method: 'DELETE' })
    carregar()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Minhas ofertas</h1>

      <section className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-semibold mb-3">Nova oferta</h2>
        <form onSubmit={criar} className="grid md:grid-cols-2 gap-3">
          <input
            required
            placeholder="Título"
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            required
            type="number"
            min={1}
            placeholder="Preço em UP$"
            value={form.precoCreditos}
            onChange={(e) => setForm({ ...form, precoCreditos: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <textarea
            required
            placeholder="Descrição do produto/serviço"
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            className="border rounded-lg px-3 py-2 md:col-span-2"
            rows={3}
          />
          {erro && (
            <div className="md:col-span-2 bg-red-50 text-red-700 text-sm rounded-lg px-3 py-2">
              {erro}
            </div>
          )}
          <button className="md:col-span-2 gradient-bg text-white px-4 py-2 rounded-lg font-semibold">
            Cadastrar oferta
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-semibold mb-3">Ofertas cadastradas</h2>
        {loading ? (
          <p className="text-gray-500 text-sm">Carregando...</p>
        ) : ofertas.length === 0 ? (
          <p className="text-gray-500 text-sm">Você ainda não cadastrou ofertas.</p>
        ) : (
          <ul className="divide-y">
            {ofertas.map((o) => (
              <li key={o.id} className="py-3 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{o.titulo}</span>
                    {!o.ativa && (
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                        inativa
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{o.descricao}</p>
                  <div className="text-pink-600 font-semibold text-sm mt-1">
                    UP$ {o.precoCreditos.toLocaleString('pt-BR')}
                  </div>
                </div>
                {o.ativa && (
                  <button
                    onClick={() => desativar(o.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Desativar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
