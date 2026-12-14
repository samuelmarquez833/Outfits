'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { markOnboardingSeen } from '@/lib/onboarding'

const STEPS = [
  {
    icon: '📸',
    title: 'Upload your clothes',
    desc: 'Start by uploading photos of your garments to the closet. Drag and drop them or tap to pick from your gallery.',
    caption: 'Upload photos of your clothes to the closet',
  },
  {
    icon: '🧺',
    title: 'Use the basket',
    desc: "Mark dirty clothes so they don't show up when building outfits. Once washed, bring them back with a tap.",
    caption: 'Mark dirty clothes to skip them',
  },
  {
    icon: '⭐',
    title: 'Save outfits',
    desc: "Combine top + bottom + shoes and save your favorite outfits. They'll be ready whenever you don't know what to wear.",
    caption: 'Save your favorite combinations',
  },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  const finish = () => {
    markOnboardingSeen()
    router.push('/closet')
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center p-6">
      <div key={step} className="animate-fade-in w-full max-w-[360px] text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[20px] bg-[var(--accent-bg)] text-4xl">
          {current.icon}
        </div>

        <div className="mb-2.5 text-2xl font-bold tracking-[-0.5px] text-[var(--text)]">
          {current.title}
        </div>
        <div className="mb-8 text-[15px] leading-relaxed text-[var(--text4)]">{current.desc}</div>

        <div className="mb-8 rounded-[14px] border border-[var(--border)] bg-[var(--bg3)] p-4">
          <StepIllustration step={step} />
          <div className="mt-2.5 text-[11px] text-[var(--text5)]">{current.caption}</div>
        </div>

        <div className="mb-6 flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="h-2 w-2 rounded-full transition-colors"
              style={{ background: i === step ? 'var(--accent)' : 'var(--border2)' }}
            />
          ))}
        </div>

        <div className="flex justify-center gap-3">
          {!isLast && (
            <button
              onClick={finish}
              className="rounded-[10px] px-6 py-3 text-sm font-medium text-[var(--text5)] transition-colors hover:text-[var(--text3)]"
            >
              Skip
            </button>
          )}
          <button
            onClick={() => (isLast ? finish() : setStep((s) => s + 1))}
            className="rounded-[10px] bg-[var(--accent)] px-8 py-3 text-sm font-semibold text-[var(--avatar-text)] transition-all hover:scale-[1.02] hover:bg-[var(--accent-hover)] active:scale-[0.98]"
          >
            {isLast ? 'Get started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}

function StepIllustration({ step }) {
  if (step === 0) {
    return (
      <div className="flex justify-center gap-2">
        {[
          ['Top', 'oklch(0.35 0.08 220)'],
          ['Bottom', 'oklch(0.3 0.06 250)'],
          ['Shoes', 'oklch(0.6 0.01 0)'],
        ].map(([label, color]) => (
          <div
            key={label}
            className="flex h-[70px] w-14 items-center justify-center rounded-lg text-[9px] text-[var(--photo-label)]"
            style={{ background: color }}
          >
            {label}
          </div>
        ))}
      </div>
    )
  }

  if (step === 1) {
    return (
      <div className="flex items-center justify-center gap-3">
        <div
          className="h-[60px] w-12 rounded-lg opacity-50"
          style={{ background: 'oklch(0.4 0.06 150)' }}
        />
        <div className="flex flex-col items-center gap-1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" aria-hidden>
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          <div className="text-[9px] text-[var(--text5)]">Dirty</div>
        </div>
        <div
          className="h-[60px] w-12 rounded-lg border-2 border-[var(--dirty-text)]"
          style={{ background: 'oklch(0.4 0.06 150)' }}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex gap-1">
        {['oklch(0.35 0.08 220)', 'oklch(0.3 0.06 250)', 'oklch(0.6 0.01 0)'].map((c) => (
          <div key={c} className="h-9 w-12 rounded-md" style={{ background: c }} />
        ))}
      </div>
      <div className="mt-1 text-xs font-semibold text-[var(--text3)]">Casual Friday ⭐</div>
    </div>
  )
}

