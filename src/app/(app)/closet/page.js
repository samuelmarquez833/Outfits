'use client'

import { useRef, useState } from 'react'
import { GarmentPhoto } from '@/components/GarmentPhoto'
import { ScreenHeader } from '@/components/ScreenHeader'
import { useCloset } from '@/lib/closet-store'
import { GARMENT_TYPES } from '@/lib/types'

export default function ClosetPage() {
  const { garments, addGarment, deleteGarment, setDirty } = useCloset()

  const cleanCount = garments.filter((g) => !g.isDirty).length
  const dirtyGarments = garments.filter((g) => g.isDirty)

  return (
    <div className="animate-fade-in mx-auto w-full max-w-[720px] px-4 py-5">
      <ScreenHeader
        title="Closet"
        counter={`${cleanCount} clean · ${dirtyGarments.length} in basket`}
      />

      {/* PRENDAS LIMPIAS */}
      <div className="mb-8">
        <SectionLabel>Clean Garments</SectionLabel>

        {GARMENT_TYPES.map(({ key, label }) => {
          const items = garments.filter((g) => g.type === key && !g.isDirty)

          return (
            <div key={key} className="mb-6">
              <div className="mb-3 text-lg font-semibold text-[var(--text2)]">{label}</div>

              <div className="rounded-xl bg-[var(--bg3)] p-3">
                <PhotoGrid>
                  {items.map((g) => (
                    <CleanTile
                      key={g.id}
                      garment={g}
                      onDirty={() => setDirty(g.id, true)}
                      onDelete={() => deleteGarment(g.id)}
                    />
                  ))}
                  <UploadTile onFile={(file) => addGarment(key, file)} />
                </PhotoGrid>

                {items.length === 0 && (
                  <div className="py-4 text-center text-[13px] text-[var(--text6)]">
                    No garments here
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* CESTA DE ROPA SUCIA */}
      {dirtyGarments.length > 0 && (
        <div className="mb-8">
          <SectionLabel badge={dirtyGarments.length}>Laundry Basket</SectionLabel>

          {GARMENT_TYPES.map(({ key, label }) => {
            const typeDirty = dirtyGarments.filter((g) => g.type === key)
            if (typeDirty.length === 0) return null

            return (
              <div key={key} className="mb-4">
                <div className="mb-2.5 text-base font-semibold text-[var(--text3)]">{label}</div>
                <div className="rounded-xl bg-[var(--bg3)] p-3">
                  <PhotoGrid>
                    {typeDirty.map((g) => (
                      <DirtyTile key={g.id} garment={g} onClean={() => setDirty(g.id, false)} />
                    ))}
                  </PhotoGrid>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SectionLabel({ children, badge }) {
  return (
    <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[1.5px] text-[var(--text5)]">
      <span>{children}</span>
      {badge !== undefined && (
        <span className="rounded-[10px] bg-[var(--dirty-bg)] px-2 py-0.5 text-[11px] font-medium normal-case tracking-normal text-[var(--dirty-text)]">
          {badge}
        </span>
      )}
    </div>
  )
}

function PhotoGrid({ children }) {
  return <div className="grid grid-cols-[repeat(auto-fill,minmax(90px,1fr))] gap-2">{children}</div>
}

function CleanTile({ garment, onDirty, onDelete }) {
  return (
    <div className="group relative aspect-[3/4] overflow-hidden rounded-lg">
      <GarmentPhoto garment={garment} />
      <div className="absolute inset-0 flex items-start justify-end gap-1 p-1.5 opacity-0 transition-opacity group-hover:bg-[var(--overlay)] group-hover:opacity-100 focus-within:bg-[var(--overlay)] focus-within:opacity-100">
        <OverlayButton onClick={onDirty} title="Move to basket">
          🧺
        </OverlayButton>
        <OverlayButton onClick={onDelete} title="Delete">
          ✕
        </OverlayButton>
      </div>
    </div>
  )
}

function DirtyTile({ garment, onClean }) {
  return (
    <div className="group relative aspect-[3/4] overflow-hidden rounded-lg opacity-70">
      <GarmentPhoto garment={garment} />
      <div className="absolute inset-0 flex items-end justify-center p-1.5 opacity-0 transition-opacity group-hover:bg-[var(--overlay)] group-hover:opacity-100 focus-within:bg-[var(--overlay)] focus-within:opacity-100">
        <button
          onClick={onClean}
          className="rounded-md bg-[var(--overlay-btn)] px-3 py-1 text-[11px] text-[var(--text)] backdrop-blur-sm"
        >
          Clean
        </button>
      </div>
    </div>
  )
}

function OverlayButton({ onClick, title, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex h-[26px] w-[26px] items-center justify-center rounded-md bg-[var(--overlay-btn)] text-xs backdrop-blur-sm"
    >
      {children}
    </button>
  )
}

function UploadTile({ onFile }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const take = (files) => {
    const file = files?.[0]
    if (file) onFile(file)
  }

  return (
    <button
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        take(e.dataTransfer.files)
      }}
      className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed transition-colors hover:border-[var(--accent)] hover:bg-[var(--upload-hover-bg)]"
      style={{
        borderColor: dragging ? 'var(--accent)' : 'var(--border2)',
        background: dragging ? 'var(--upload-hover-bg)' : undefined,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => take(e.target.files)}
      />
      <div className="text-xl text-[var(--text6)]">+</div>
      <div className="text-[10px] text-[var(--text6)]">Upload</div>
    </button>
  )
}
