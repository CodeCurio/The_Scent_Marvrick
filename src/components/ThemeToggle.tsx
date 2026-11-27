'use client'

import * as React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-foreground/[0.04] border border-[#C8AD77]/25 shrink-0 aspect-square" />
    )
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-foreground/[0.04] hover:bg-foreground/[0.08] text-foreground hover:text-primary hover:scale-105 transition-all hidden sm:flex items-center justify-center cursor-pointer border border-[#C8AD77]/25 hover:border-[#C8AD77]/50 shadow-sm shrink-0 aspect-square"
    >
      {theme === 'dark' ? (
        <Sun className="w-4 h-4" />
      ) : (
        <Moon className="w-4 h-4" />
      )}
    </button>
  )
}
