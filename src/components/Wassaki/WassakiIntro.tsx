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
      className={`fixed inset-0 z-[99999] flex items-center justify-center bg-[#07164f]/95 backdrop-blur-sm p-6 text-center transition-opacity duration-400 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-[#dce5ff] bg-gradient-to-b from-white to-[#eef3ff] px-8 py-10 shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-4 top-4 rounded-full border border-[#dce5ff] bg-white px-3.5 py-1 text-xs font-semibold text-[#07164f] transition hover:bg-[#eef3ff] cursor-pointer"
        >
          Skip
        </button>

        <div className="relative h-36 w-36 overflow-hidden rounded-full border-2 border-[#2454ce] shadow-[0_0_28px_rgba(36,84,206,0.28)]">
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
          className="text-2xl font-bold tracking-[0.18em] text-[#07164f]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          WASSAKI COLLECTION
        </div>

        <div
          className="text-sm italic tracking-wide text-[#2454ce]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Wear Wassaki Wear Elegance
        </div>

        <button
          type="button"
          onClick={dismiss}
          className="mt-2 rounded-full bg-[#07164f] px-6 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#2454ce] cursor-pointer"
        >
          Enter Store
        </button>
      </div>
    </div>
  )
}
