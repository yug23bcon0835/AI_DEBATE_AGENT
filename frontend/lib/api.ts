const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "")

export interface DebateVerdict {
  winner: "pro" | "con" | "tie"
  reasoning: string
  keyPoints: string[]
}

export interface DebateResponse {
  threadId: string
  topic: string
  proStance: string
  conStance: string
  proArguments: string[]
  conArguments: string[]
  proRebuttals: string[]
  conRebuttals: string[]
  verdict: DebateVerdict
  finalMarkdown: string
}

interface CreateDebateOptions {
  signal?: AbortSignal
}

export async function createDebate(topic: string, options: CreateDebateOptions = {}): Promise<DebateResponse> {
  const sanitizedTopic = topic.trim()
  if (!sanitizedTopic) {
    throw new Error("A debate topic is required.")
  }

  const response = await fetch(`${apiBase}/debate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ topic: sanitizedTopic }),
    signal: options.signal,
  })

  if (!response.ok) {
    let detail = "Unable to generate debate."
    try {
      const errorBody = await response.json()
      detail = errorBody?.detail ?? detail
    } catch (_err) {
      // ignore JSON parse errors and fall back to default message
    }
    throw new Error(detail)
  }

  return (await response.json()) as DebateResponse
}
