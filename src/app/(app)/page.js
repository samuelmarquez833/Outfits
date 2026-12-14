'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { GarmentPhoto } from '@/components/GarmentPhoto'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useCloset } from '@/lib/closet-store'
import { GARMENT_TYPES } from '@/lib/types'

const wrap = (i, len) => (len === 0 ? 0 : ((i % len) + len) % len)

const SLOT_TYPES = ['top', 'bottom', 'shoes']

export default function CrearPage() {
  const { garments, addOutfit } = useCloset()

  const [index, setIndex] = useState({ top: 0, bottom: 0, shoes: 0 })
  const [name, setName] = useState('')
  const [saved, setSaved] = useState(false)

  const cleanBy = useMemo(() => {
    const map = {}
    for (const type of SLOT_TYPES) {
      map[type] = garments.filter((g) => g.type === type && !g.isDirty)
    }
    return map
  }, [garments])

  const hasShoes = garments.some((g) => g.type === 'shoes' && !g.isDirty)
  const visibleSlots = hasShoes ? SLOT_TYPES : SLOT_TYPES.slice(0, 2)

  const totalClean = garments.filter((g) => !g.isDirty).length
  const enoughToBuild =
    garments.some((g) => g.type === 'top' && !g.isDirty) &&
    garments.some((g) => g.type === 'bottom' && !g.isDirty)

  const move = (type, delta) => {
    setIndex((prev) => ({ ...prev, [type]: wrap(prev[type] + delta, cleanBy[type].length) }))
  }

  const handleSave = () => {
    const ids = []
    for (const type of visibleSlots) {
      const list = cleanBy[type]
      if (list.length === 0) continue
      ids.push(list[wrap(index[type], list.length)].id)
    }
    if (ids.length < 2) return

    const fallback = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    addOutfit(ids, name.trim() || fallback)
    setName('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (totalClean === 0) {
    return (
      <div className="animate-fade-in mx-auto w-full max-w-[480px] px-4 py-5">
        <ScreenHeader title="Create" />
        <EmptyState
          emoji="👕"
          text="Your closet is empty. Upload your first garment to get started."
          cta="Go to Closet"
        />
      </div>
    )
  }

  if (!enoughToBuild) {
    return (
      <div className="animate-fade-in mx-auto w-full max-w-[480px] px-4 py-5">
        <ScreenHeader title="Create" />
        <EmptyState
          emoji="🧺"
          text="You need at least one clean top and one clean bottom to build an outfit."
          cta="Go to Closet"
        />
      </div>
    )
  }

  return (
    <div className="animate-fade-in mx-auto w-full max-w-[480px] px-4 py-5">
      <div className="mb-6">
        <ScreenHeader title="Create" />
      </div>

      {visibleSlots.map((type) => {
        const list = cleanBy[type]
        const len = list.length
        const idx = wrap(index[type], len)
        const current = len > 0 ? list[idx] : null
        const prev = len > 0 ? list[wrap(idx - 1, len)] : null
        const next = len > 0 ? list[wrap(idx + 1, len)] : null
        const slotLabel = GARMENT_TYPES.find((t) => t.key === type).slot

        return (
          <div key={type} className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[15px] font-semibold text-[var(--text3)]">{slotLabel}</div>
            </div>

            <div className="flex items-center justify-center gap-2 px-1">
              <SideItem garment={prev} />
              <div className="h-[200px] w-[160px] flex-shrink-0 overflow-hidden rounded-[14px] border-2 border-[var(--border2)] shadow-[0_8px_32px_var(--shadow)] transition-all">
                {current ? (
                  <GarmentPhoto garment={current} labelSize={13} />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[var(--bg4)] text-[13px] text-[var(--text6)]">
                    No garments
                  </div>
                )}
              </div>
              <SideItem garment={next} />
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-4">
              <ArrowButton onClick={() => move(type, -1)} label="Previous">
                ←
              </ArrowButton>
              <div className="text-xs text-[var(--text5)]">
                {len > 0 ? `${idx + 1} / ${len}` : '0'}
              </div>
              <ArrowButton onClick={() => move(type, 1)} label="Next">
                →
              </ArrowButton>
            </div>
          </div>
        )
      })}

      <div className="mt-2">
        <input
          type="text"
          placeholder="Outfit name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mb-3 w-full rounded-[10px] border border-[var(--border2)] bg-[var(--bg4)] px-4 py-3 text-sm text-[var(--text)]"
        />
        <button
          onClick={handleSave}
          className="w-full rounded-xl bg-[var(--accent)] py-3.5 text-[15px] font-semibold text-[var(--avatar-text)] transition-all hover:bg-[var(--accent-hover)] hover:scale-[1.01] active:scale-[0.98]"
        >
          Save Outfit
        </button>
      </div>

      {saved && (
        <div className="animate-fade-in-fast mt-3 rounded-[10px] bg-[var(--success-bg)] px-4 py-3 text-center text-sm text-[var(--success-text)]">
          ✓ Outfit saved
        </div>
      )}
    </div>
  )
}

function SideItem({ garment }) {
  return (
    <div className="h-20 w-16 flex-shrink-0 scale-90 overflow-hidden rounded-[10px] opacity-35 transition-all">
      {garment ? <GarmentPhoto garment={garment} /> : <div className="h-full w-full bg-[var(--bg4)]" />}
    </div>
  )
}

function ArrowButton({ onClick, label, children }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border2)] bg-[var(--bg4)] text-base text-[var(--text3)] transition-colors hover:bg-[var(--hover-bg)]"
    >
      {children}
    </button>
  )
}

function EmptyState({ emoji, text, cta }) {
  return (
    <div className="px-5 py-16 text-center">
      <div className="mb-3 text-[40px] opacity-30">{emoji}</div>
      <div className="mb-4 text-[15px] text-[var(--text7)]">{text}</div>
      <Link
        href="/closet"
        className="inline-block rounded-[10px] bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--avatar-text)] hover:bg-[var(--accent-hover)]"
      >
        {cta}
      </Link>
    </div>
  )
}
