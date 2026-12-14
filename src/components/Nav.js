'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserMenu } from './UserMenu'

const TABS = [
  { href: '/', label: 'Create' },
  { href: '/closet', label: 'Closet' },
  { href: '/outfits', label: 'Outfits' },
]

function PlusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 12h18M12 3v18" />
    </svg>
  )
}

function ShirtIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M20.38 3.46L16 2 12 5.5 8 2l-4.38 1.46a2 2 0 00-1.34 2.04l.9 7.2a2 2 0 002 1.8h13.64a2 2 0 002-1.8l.9-7.2a2 2 0 00-1.34-2.04z" />
      <path d="M8 2v20M16 2v20" />
    </svg>
  )
}

const ICONS = [PlusIcon, GridIcon, ShirtIcon]

export function TopBar() {
  const pathname = usePathname()

  return (
    <div className="sticky top-0 z-[100] hidden h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg2)] px-6 md:flex">
      <div className="flex items-center gap-8">
        <div className="text-xl font-bold tracking-[-0.5px]">Outfits</div>
        <div className="flex gap-1">
          {TABS.map((tab) => {
            const active = pathname === tab.href
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--hover-bg)]"
                style={{
                  background: active ? 'var(--accent-bg)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text7)',
                }}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>
      </div>
      <UserMenu />
    </div>
  )
}

export function BottomBar() {
  const pathname = usePathname()

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] flex h-16 items-center justify-around border-t border-[var(--border)] bg-[var(--bg2)] pb-[env(safe-area-inset-bottom,0)] md:hidden">
      {TABS.map((tab, i) => {
        const Icon = ICONS[i]
        const active = pathname === tab.href
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex flex-col items-center gap-[3px] px-4 py-2 transition-colors"
            style={{ color: active ? 'var(--accent)' : 'var(--text7)' }}
          >
            <Icon />
            <div className="text-[11px] font-medium">{tab.label}</div>
          </Link>
        )
      })}
    </div>
  )
}
