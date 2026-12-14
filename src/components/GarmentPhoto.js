/**
 * Foto de una prenda. Mientras no exista Storage, cae al color de relleno
 * con el nombre encima — igual que el diseño.
 */
export function GarmentPhoto({ garment, labelSize = 10 }) {
  if (garment.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={garment.imageUrl} alt={garment.label} className="h-full w-full object-cover" />
  }

  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ background: garment.placeholderColor }}
    >
      <div className="p-1 text-center text-[var(--photo-label)]" style={{ fontSize: labelSize }}>
        {garment.label}
      </div>
    </div>
  )
}
