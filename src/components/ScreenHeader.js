import { UserMenu } from './UserMenu'

/** Título de pantalla. El avatar solo se ve en móvil: en escritorio vive en la barra de arriba. */
export function ScreenHeader({ title, counter }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-[28px] font-bold tracking-[-1px]">{title}</h1>
        <div className="md:hidden">
          <UserMenu size={32} />
        </div>
      </div>
      {counter !== undefined && (
        <div className="mb-5 mt-1 text-[13px] text-[var(--text7)]">{counter}</div>
      )}
    </>
  )
}
