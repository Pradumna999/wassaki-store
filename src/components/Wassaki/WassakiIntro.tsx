'use client'

import Image from 'next/image'
import React, { useCallback, useEffect, useState } from 'react'

const INTRO_SESSION_KEY = 'wassakiIntroSeen'

export const WassakiIntro: React.FC = () => {
  const [visible, setVisible] = useState(false)
  const [fading, setFading] = useState(false)

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1')
    } catch {
      // Ignore storage failures
    }
    setFading(true)
    window.setTimeout(() => {
      setVisible(false)
    }, 400)
  }, [])

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY)) {
        return
      }
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1')
    } catch {
      return
    }

    const showTimer = window.setTimeout(() => {
      setVisible(true)
    }, 0)
    const hideTimer = window.setTimeout(() => {
      dismiss()
    }, 1800)

    return () => {
      window.clearTimeout(showTimer)
      window.clearTimeout(hideTimer)
    }
  }, [dismiss])

  if (!visible) return null

  return (
    <div
      id="wassakiIntro"
      aria-label="Wassaki Collection welcome screen"
      className={`fixed inset-0 z-[99999] flex items-center justify-center bg-gradient-to-br from-[#0b3b2d]/95 via-[#0f4c3a]/95 to-[#c2410c]/90 backdrop-blur-sm p-6 text-center transition-opacity duration-400 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-[#fed7aa] bg-gradient-to-b from-white to-[#f2f8f5] px-8 py-10 shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-4 top-4 rounded-full border border-[#dce6e1] bg-white px-3.5 py-1 text-xs font-semibold text-[#0f4c3a] transition hover:border-[#ea580c] hover:text-[#ea580c] cursor-pointer"
        >
          Skip
        </button>

        <div className="relative h-36 w-36 overflow-hidden rounded-full border-2 border-[#ea580c] shadow-[0_0_28px_rgba(234,88,12,0.28)]">
          <Image
            src="/wassaki-logo.webp"
            alt="Wassaki Collection logo"
            fill
            sizes="144px"
            priority
            className="object-cover"
          />
        </div>

        <div
          className="text-2xl font-bold tracking-[0.18em] text-[#0f4c3a]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          WASSAKI COLLECTION
        </div>

        <div
          className="text-sm italic tracking-wide text-[#ea580c]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Wear Wassaki · Wear Elegance
        </div>

        <button
          type="button"
          onClick={dismiss}
          className="mt-2 rounded-full bg-[#0f4c3a] px-6 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#ea580c] cursor-pointer"
        >
          Explore Apparel
        </button>
      </div>
    </div>
  )
}
