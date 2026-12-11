"use client"

import { useTheme } from "./custom-theme-provider"
import { Sun, Moon, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useMounted } from "@/hooks/useMounted"

export default function ThemeToggle() {
  const mounted = useMounted()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [isLoading, setIsLoading] = useState(true)

  // Small delay to prevent flash of incorrect theme
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 100)
    return () => clearTimeout(timer)
  }, [])

  if (!mounted || isLoading) {
    return (
      <button
        className="flex items-center justify-center w-10 h-10 rounded-full
        bg-neutral-200 dark:bg-neutral-800 animate-pulse"
        aria-label="Loading theme"
        disabled
      >
        <Loader2 className="w-5 h-5 animate-spin" />
      </button>
    )
  }

  const isDark = resolvedTheme === 'dark'
  const nextTheme = isDark ? 'light' : 'dark'
  const Icon = isDark ? Sun : Moon

  return (
    <button
      onClick={() => setTheme(nextTheme)}
      className="flex items-center justify-center w-10 h-10 rounded-full
      bg-neutral-200 text-neutral-800 transition-all duration-300 hover:bg-neutral-300
      dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700 cursor-pointer
      focus:outline-none"
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
    >
      <Icon size={22} />
    </button>

  );
}
