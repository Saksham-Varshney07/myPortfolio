import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

const COUNTER_KEY = "saksham-varshney-portfolio-views"

let inMemoryCount = 0

async function fetchFromUpstash(shouldIncrement: boolean, url: string, token: string): Promise<number | null> {
  try {
    const endpoint = shouldIncrement ? `${url}/incr/portfolio:views` : `${url}/get/portfolio:views`
    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) return null
    const data = await res.json()
    const raw = typeof data.result === "number" ? data.result : parseInt(data.result, 10)
    if (!isNaN(raw) && raw >= 0) {
      return raw
    }
  } catch {
    // Upstash error or timeout
  }
  return null
}

async function fetchFromCountApi(shouldIncrement: boolean): Promise<number | null> {
  try {
    const action = shouldIncrement ? "hit" : "get"
    const res = await fetch(`https://countapi.mileshilliard.com/api/v1/${action}/${COUNTER_KEY}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) return null
    const data = await res.json()
    const raw = typeof data.value === "number" ? data.value : parseInt(data.value, 10)
    if (!isNaN(raw) && raw >= 0) {
      return raw
    }
  } catch {
    // CountAPI error or timeout
  }
  return null
}

async function fetchFromCounterApiDev(shouldIncrement: boolean): Promise<number | null> {
  try {
    const action = shouldIncrement ? "up" : ""
    const endpoint = action
      ? `https://api.counterapi.dev/v2/saksham-varshney/portfolio-views/up`
      : `https://api.counterapi.dev/v2/saksham-varshney/portfolio-views`
    const res = await fetch(endpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) return null
    const data = await res.json()
    const raw = typeof data.value === "number" ? data.value : parseInt(data.value, 10)
    if (!isNaN(raw) && raw >= 0) {
      return raw
    }
  } catch {
    // Secondary counter error or timeout
  }
  return null
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const incParam = searchParams.get("inc")
  const shouldIncrement = incParam !== "0" && incParam !== "false"

  // 1. Upstash Redis (strictly pure Redis data)
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN

  if (upstashUrl && upstashToken) {
    const upstashCount = await fetchFromUpstash(shouldIncrement, upstashUrl, upstashToken)
    if (upstashCount !== null) {
      inMemoryCount = upstashCount
      return NextResponse.json({ count: upstashCount, source: "upstash" })
    }
  }

  // 2. High-availability global public counter (CountAPI)
  const countApiVal = await fetchFromCountApi(shouldIncrement)
  if (countApiVal !== null) {
    inMemoryCount = countApiVal
    return NextResponse.json({ count: countApiVal, source: "countapi" })
  }

  // 3. Secondary global public counter (CounterAPI v2)
  const counterApiVal = await fetchFromCounterApiDev(shouldIncrement)
  if (counterApiVal !== null) {
    inMemoryCount = counterApiVal
    return NextResponse.json({ count: counterApiVal, source: "counterapi_v2" })
  }

  // 4. In-memory local fallback
  if (shouldIncrement) {
    inMemoryCount += 1
  }
  return NextResponse.json({ count: inMemoryCount, source: "local" })
}
