"use client"

import { useEffect } from "react"

export function useSessionTimer(minutes: number) {
  useEffect(() => {
    const TIMEOUT_MS = minutes * 60 * 1000 // Convert minutes to milliseconds
    let timeoutId: NodeJS.Timeout

    const resetTimer = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        // Silently logout and reload
        fetch("/api/auth/logout", { method: "POST" }).then(() => {
          window.location.reload()
        })
      }, TIMEOUT_MS)
    }

    // Track user activity
    const events = ["mousedown", "keydown", "scroll", "touchstart", "click"]

    events.forEach((event) => {
      document.addEventListener(event, resetTimer)
    })

    // Initialize timer
    resetTimer()

    // Cleanup
    return () => {
      clearTimeout(timeoutId)
      events.forEach((event) => {
        document.removeEventListener(event, resetTimer)
      })
    }
  }, [minutes])
}
