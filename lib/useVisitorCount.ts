"use client"

import { useState, useEffect } from "react"

let globalVisitorCount: number | null = null
const listeners = new Set<(count: number) => void>()
let isFetching = false

export function useVisitorCount() {
  const [count, setCount] = useState<number | null>(() => {
    if (globalVisitorCount !== null) return globalVisitorCount
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("sv_cached_views")
      if (cached) {
        const num = parseInt(cached, 10)
        if (!isNaN(num) && num >= 0) return num
      }
    }
    return null
  })

  useEffect(() => {
    const handler = (newCount: number) => setCount(newCount)
    listeners.add(handler)

    if (globalVisitorCount !== null) {
      setCount(globalVisitorCount)
    } else if (!isFetching) {
      isFetching = true
      const hasCountedSession =
        typeof window !== "undefined" &&
        sessionStorage.getItem("sv_visitor_session_counted") === "1"

      const inc = hasCountedSession ? "0" : "1"

      fetch(`/api/views?inc=${inc}`)
        .then((res) => {
          if (!res.ok) throw new Error("Views request failed")
          return res.json()
        })
        .then((data) => {
          if (typeof data.count === "number" && !isNaN(data.count)) {
            globalVisitorCount = data.count
            if (typeof window !== "undefined") {
              sessionStorage.setItem("sv_visitor_session_counted", "1")
              localStorage.setItem("sv_cached_views", data.count.toString())
            }
            listeners.forEach((fn) => fn(data.count))
          }
        })
        .catch(() => {})
        .finally(() => {
          isFetching = false
        })
    }

    return () => {
      listeners.delete(handler)
    }
  }, [])

  return count
}
