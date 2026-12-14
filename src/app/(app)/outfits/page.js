'use client'

import Link from 'next/link'
import { GarmentPhoto } from '@/components/GarmentPhoto'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useCloset } from '@/lib/closet-store'

export default function OutfitsPage() {
  const { outfits, garments, deleteOutfit } = useCloset()

  const cards = [...outfits].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return (
    <div className="animate-fade-in mx-auto w-full max-w-[720px] px-4 py-5">
      <ScreenHeader title="Outfits" counter={`${outfits.length} saved outfits`} />

      {cards.length === 0 ? (
        <div className="px-5 py-16 text-center">
          <div className="mb-3 text-[40px] opacity-30">👔</div>
          <div className="mb-4 text-[15px] text-[var(--text7)]">No saved outfits yet</div>
          <Link
            href="/"
            className="inline-block rounded-[10px] bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--avatar-text)] hover:bg-[var(--accent-hover)]"
          >
            Create one
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
          {cards.map((outfit) => {
            const items = outfit.garmentIds
              .map((id) => garments.find((g) => g.id === id))
              .filter(Boolean)

            const date = new Date(outfit.createdAt).toLocaleDateString('en-US', {
              day: 'numeric',
              month: 'short',
            })

            return (
              <div
                key={outfit.id}
                className="overflow-hidden rounded-[14px] bg-[var(--bg3)] transition-transform hover:-translate-y-0.5"
              >
                <div className="flex h-[120px] gap-0.5">
                  {items.map((g) => (
                    <div key={g.id} className="flex-1">
                      <GarmentPhoto garment={g} />
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between px-3.5 py-3">
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--text)]">{outfit.name}</div>
                    <div className="mt-0.5 text-xs text-[var(--text5)]">
                      {items.length} garments · {date}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteOutfit(outfit.id)}
                    className="rounded-md px-2.5 py-1.5 text-xs text-[var(--text7)] transition-all hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
