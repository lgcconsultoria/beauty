'use client'

import { useCallback, useEffect, useState } from 'react'

type Oferta = {
  id: number
  titulo: string
  descricao: string
  precoCreditos: number
  empresa: { id: number; razaoSocial: string }
}

export default function MarketplacePage() {
  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null)
  const [comprandoId, setComprandoId] = useState<number | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/ofertas?q=${encodeURIComponent(q)}`)
    const data = await res.json()
    setOfertas(data.ofertas || [])
    setLoading(false)
  }, [q])

  useEffect(() => {
    carregar()
    // Disparar apenas no mount; buscas explícitas usam o submit do form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function comprar(id: number) {
    setFeedback(null)
    setComprandoId(id)
    try {
      const res = await fetch('/api/transacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ofertaId: id }),
      })
      const data = await res.json()
      if (!data.success) {
        setFeedback({ kind: 'err', msg: data.message || 'Erro ao comprar.' })
      } else {
        setFeedback({ kind: 'ok', msg: 'Compra realizada com sucesso.' })
        carregar()
      }
    } finally {
      setComprandoId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-bold">Marketplace</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            carregar()
          }}
          className="flex gap-2"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar ofertas..."
            className="border rounded-lg px-3 py-2 text-sm"
          />
          <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm">
            Buscar
          </button>
        </form>
      </div>

      {feedback && (
        <div
          className={`rounded-lg px-3 py-2 text-sm ${
            feedback.kind === 'ok'
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Carregando...</p>
      ) : ofertas.length === 0 ? (
        <p className="text-gray-500">Nenhuma oferta encontrada.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ofertas.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl shadow-sm p-5 flex flex-col">
              <div className="text-xs text-gray-500">{o.empresa.razaoSocial}</div>
              <h3 className="font-semibold mt-1">{o.titulo}</h3>
              <p className="text-sm text-gray-600 mt-2 flex-1">{o.descricao}</p>
              <div className="flex items-center justify-between mt-4">
                <div className="text-pink-600 font-bold">
                  UP$ {o.precoCreditos.toLocaleString('pt-BR')}
                </div>
                <button
                  disabled={comprandoId === o.id}
                  onClick={() => comprar(o.id)}
                  className="gradient-bg text-white text-sm px-4 py-2 rounded-lg disabled:opacity-60"
                >
                  {comprandoId === o.id ? 'Comprando...' : 'Comprar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
