'use client'

import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import clsx from 'clsx'

const KONAMI_CODE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

const KEY_LABELS: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  b: 'B',
  a: 'A',
}

function triggerEasterEgg() {
  // A single, elegant burst of confetti
  confetti({
    particleCount: 150,
    spread: 100,
    origin: { y: 0.6 },
    colors: ['#ffc247', '#6cc4f5', '#f97f95', '#fff6e0', '#2aaf3d', '#e2543a'],
    zIndex: 9999,
    disableForReducedMotion: true,
  })
}

export default function Konami() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let input: string[] = []
    let timeout: NodeJS.Timeout

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore modifier keys that might break the sequence (like Shift for capital A/B)
      if (
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta'
      ) {
        return
      }

      // Ignore if user is typing in an input or textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return
      }

      const expectedKey = KONAMI_CODE[input.length]

      if (e.key.toLowerCase() === expectedKey.toLowerCase()) {
        input.push(e.key)
        setProgress(input.length)

        clearTimeout(timeout)
        if (input.length === KONAMI_CODE.length) {
          triggerEasterEgg()
          input = []

          // Clear progress after a few seconds so the success message dismisses
          timeout = setTimeout(() => setProgress(0), 3000)
        } else {
          // Auto-dismiss if they stop typing for 5 seconds
          timeout = setTimeout(() => {
            input = []
            setProgress(0)
          }, 5000)
        }
      } else {
        // If they mess up, check if the key they pressed is the start of a new sequence
        clearTimeout(timeout)
        if (e.key.toLowerCase() === KONAMI_CODE[0].toLowerCase()) {
          input = [e.key]
          setProgress(1)
          timeout = setTimeout(() => {
            input = []
            setProgress(0)
          }, 5000)
        } else {
          input = []
          setProgress(0)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      clearTimeout(timeout)
    }
  }, [])

  // Only show the hint if they've at least hit Up Up Down Down
  if (progress < 4) return null

  return (
    <>
      <style>{`
        @keyframes konami-shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
      <div className="animate-in slide-in-from-bottom-5 fade-in fixed right-6 bottom-6 z-[9999] duration-300">
        <div className="border-footer-link relative overflow-hidden border-2 bg-[#1c1829] p-4">
          {progress === KONAMI_CODE.length ? (
            <div className="text-footer-link flex h-8 items-center justify-center font-mono font-bold">
              Cheat Code Activated! 🚀
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-[#f4efe6]">
                Secret sequence detected:
              </span>
              <div className="flex items-center gap-1.5 pb-1">
                {KONAMI_CODE.map((key, index) => {
                  const isPressed = index < progress
                  const isNext = index === progress

                  return (
                    <kbd
                      key={index}
                      className={clsx(
                        'flex h-7 min-w-[28px] items-center justify-center rounded border px-1.5 font-sans text-sm font-semibold transition-all duration-200',
                        isPressed &&
                          'border-footer-link bg-footer-link text-[#1c1829]',
                        isNext &&
                          'border-footer-link text-footer-link scale-110 animate-pulse bg-transparent',
                        !isPressed &&
                          !isNext &&
                          'border-[#5c566e] bg-transparent text-[#aca5bd]',
                      )}
                    >
                      {KEY_LABELS[key]}
                    </kbd>
                  )
                })}
              </div>
              {/* Timeout Progress Bar */}
              <div
                key={progress}
                className="bg-footer-link absolute bottom-0 left-0 h-[3px]"
                style={{ animation: 'konami-shrink 5s linear forwards' }}
              />
            </div>
          )}
        </div>
      </div>
    </>
  )
}
