'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'

// TEMPORAL: no hay usuarios reales (una sola contraseña compartida).
const USER = { email: 'shared account', initial: 'O' }

export function UserMenu({ size = 36 }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const router = useRouter()

  useEffect(() => {
    if (!open) return
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{ width: size, height: size }}
        className="flex items-center justify-center rounded-full bg-[var(--accent)] text-[13px] font-semibold text-[var(--avatar-text)] md:text-sm"
        aria-label="Account"
      >
        {USER.initial}
      </button>

      {open && (
        <div className="animate-fade-in-fast absolute right-0 top-11 z-[200] min-w-[200px] rounded-xl border border-[var(--border2)] bg-[var(--bg5)] px-4 py-3 shadow-[0_12px_40px_var(--shadow-lg)]">
          <div className="mb-2 text-[13px] text-[var(--text4)]">{USER.email}</div>
          <button
            onClick={async () => {
              await apiFetch('/logout', { method: 'POST' })
              router.push('/login')
            }}
            className="py-1.5 text-sm text-[var(--danger)] hover:text-[var(--danger-hover)]"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
