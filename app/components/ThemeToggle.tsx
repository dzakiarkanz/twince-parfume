"use client"

import { useEffect, useState } from "react"

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const [isDark, setIsDark] = useState(false)

  const applyTheme = (mode: string) => {
    const darkActive = mode === "dark"
    setIsDark(darkActive)
    try {
      if (darkActive) {
        document.documentElement.classList.add("dark")
        document.documentElement.setAttribute("data-theme", "dark")
      } else {
        document.documentElement.classList.remove("dark")
        document.documentElement.setAttribute("data-theme", "light")
      }
      localStorage.setItem("theme", mode)
    } catch (e) {
      // ignore
    }
  }

  useEffect(() => {
    setMounted(true)
    try {
      const saved = localStorage.getItem("theme")
      if (saved === "dark" || saved === "light") {
        applyTheme(saved)
        return
      }
      const active = document.documentElement.classList.contains("dark") ||
        document.documentElement.getAttribute("data-theme") === "dark"
      applyTheme(active ? "dark" : "light")
    } catch (e) {
      applyTheme("light")
    }
  }, [])

  function toggle() {
    const currentDark = document.documentElement.classList.contains("dark")
    const next = currentDark ? "light" : "dark"
    applyTheme(next)
  }

  return (
    <button
      aria-label="Toggle theme"
      aria-pressed={isDark}
      title={isDark ? "Ganti ke Mode Terang (Light Mode)" : "Ganti ke Mode Gelap (Dark Mode)"}
      onClick={toggle}
      className="theme-toggle nav-action-btn flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95"
      type="button"
    >
      {mounted && isDark ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sun text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]">
          <circle cx="12" cy="12" r="4"></circle>
          <path d="M12 2v2"></path>
          <path d="M12 20v2"></path>
          <path d="M4.93 4.93l1.41 1.41"></path>
          <path d="M17.66 17.66l1.41 1.41"></path>
          <path d="M2 12h2"></path>
          <path d="M20 12h2"></path>
          <path d="M4.93 19.07l1.41-1.41"></path>
          <path d="M17.66 6.34l1.41-1.41"></path>
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-moon text-stone-700 dark:text-stone-300">
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"></path>
        </svg>
      )}
    </button>
  )
}
