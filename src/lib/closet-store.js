'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useToast } from './toast-context'
import { API_URL, apiFetch } from './api'

const UPLOAD_COLORS = [
  'oklch(0.4 0.1 200)',
  'oklch(0.5 0.08 120)',
  'oklch(0.35 0.12 300)',
  'oklch(0.45 0.06 50)',
]

// Color estable por id: así no cambia en cada recarga.
const colorForId = (id) => {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return UPLOAD_COLORS[h % UPLOAD_COLORS.length]
}

// Fila que regresa el backend (snake_case) -> Garment (camelCase) que usa la UI.
function rowToGarment(row) {
  return {
    id: row.id,
    type: row.type,
    color: row.color,
    imageUrl: row.has_photo ? `${API_URL}/api/clothes/${row.id}/photo` : null,
    placeholderColor: colorForId(row.id),
    label: row.color || row.type,
    isDirty: row.is_dirty,
    createdAt: row.created_at,
  }
}

function rowToOutfit(row) {
  return {
    id: row.id,
    garmentIds: row.clothes_ids,
    name: row.name ?? '',
    createdAt: row.created_at,
  }
}

const ClosetContext = createContext(null)

export function ClosetProvider({ children }) {
  const { showToast } = useToast()

  const [garments, setGarments] = useState([])
  const [outfits, setOutfits] = useState([])

  // Carga inicial: pide prendas y outfits reales al backend.
  useEffect(() => {
    async function load() {
      try {
        const clothesRes = await apiFetch('/clothes')
        if (clothesRes.ok) {
          const rows = await clothesRes.json()
          setGarments(rows.map(rowToGarment))
        }

        const outfitsRes = await apiFetch('/outfits')
        if (outfitsRes.ok) {
          const rows = await outfitsRes.json()
          setOutfits(rows.map(rowToOutfit))
        }
      } catch {
        // apiFetch ya redirigió a /login si era 401; cualquier otro error se ignora aquí.
      }
    }
    load()
  }, [])

  /**************************** CLOTHES *******************************/

  async function addGarment(type, file) {
    const MAX_SIZE = 5 * 1024 * 1024 // 5 MB
    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

    if (!ALLOWED.includes(file.type)) {
      showToast('Only JPG, PNG or WebP images are allowed.', 'error')
      return
    }
    if (file.size > MAX_SIZE) {
      showToast('Image must be under 5 MB.', 'error')
      return
    }

    // 1. Crear el registro de la prenda.
    const createRes = await apiFetch('/clothes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type }),
    })
    if (!createRes.ok) {
      showToast('Failed to save garment. Try again.', 'error')
      return
    }
    const created = await createRes.json()

    // 2. Subir la foto de esa prenda (ruta aparte, multipart).
    const form = new FormData()
    form.append('photo', file)
    const photoRes = await apiFetch(`/clothes/${created.id}/photo`, {
      method: 'PUT',
      body: form,
    })
    if (!photoRes.ok) {
      showToast('Failed to upload garment photo.', 'error')
      return
    }

    setGarments((prev) => [...prev, rowToGarment({ ...created, has_photo: true })])
  }

  async function deleteGarment(id) {
    const res = await apiFetch(`/clothes/${id}`, { method: 'DELETE' })
    if (!res.ok) {
      showToast('Failed to delete garment.', 'error')
      return
    }

    setGarments((prev) => prev.filter((g) => g.id !== id))
    // El backend ya quitó el id de outfits.clothes_ids (trigger); replicamos en local.
    setOutfits((prev) =>
      prev.map((o) =>
        o.garmentIds.includes(id)
          ? { ...o, garmentIds: o.garmentIds.filter((gid) => gid !== id) }
          : o
      )
    )
  }

  async function setDirty(id, isDirty) {
    const res = await apiFetch(`/clothes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDirty }),
    })
    if (!res.ok) {
      showToast('Failed to update garment.', 'error')
      return
    }

    setGarments((prev) => prev.map((g) => (g.id === id ? { ...g, isDirty } : g)))
  }

  /**************************** OUTFITS *******************************/

  async function addOutfit(garmentIds, name) {
    if (garmentIds.length === 0) return

    const res = await apiFetch('/outfits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clothesIds: garmentIds, name: name.trim() }),
    })
    if (!res.ok) {
      showToast('Failed to save outfit. Try again.', 'error')
      return
    }
    const created = await res.json()
    setOutfits((prev) => [...prev, rowToOutfit(created)])
  }

  async function deleteOutfit(id) {
    const res = await apiFetch(`/outfits/${id}`, { method: 'DELETE' })
    if (!res.ok) {
      showToast('Failed to delete outfit.', 'error')
      return
    }
    setOutfits((prev) => prev.filter((o) => o.id !== id))
  }

  const value = useMemo(
    () => ({
      garments,
      outfits,
      addGarment,
      deleteGarment,
      setDirty,
      addOutfit,
      deleteOutfit,
    }),
    [garments, outfits]
  )

  return <ClosetContext.Provider value={value}>{children}</ClosetContext.Provider>
}

export function useCloset() {
  const ctx = useContext(ClosetContext)
  if (!ctx) throw new Error('useCloset debe usarse dentro de <ClosetProvider>')
  return ctx
}
