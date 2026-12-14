'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { API_URL } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch(`${API_URL}/api/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    setLoading(false)

    if (!res.ok) {
      setError('Wrong password')
      return
    }

    router.push('/closet')
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-[320px] text-center">
        <div className="mb-6 text-2xl font-bold tracking-[-0.5px] text-[var(--text)]">Outfits</div>

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          className="mb-3 w-full rounded-[10px] border border-[var(--border2)] bg-[var(--bg4)] px-4 py-3 text-sm text-[var(--text)]"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[var(--accent)] py-3.5 text-[15px] font-semibold text-[var(--avatar-text)] transition-all hover:bg-[var(--accent-hover)] disabled:opacity-60"
        >
          {loading ? 'Entering…' : 'Enter'}
        </button>

        {error && <div className="mt-3 text-sm text-[var(--danger)]">{error}</div>}
      </form>
    </div>
  )
}
