"use client"

import { useEffect, useState } from "react"
import { ArrowLeft } from "lucide-react"

import { DebateSide } from "@/components/debate-side"
import { DebateVerdict } from "@/components/debate-verdict"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { createDebate, type DebateResponse } from "@/lib/api"

interface DebateContainerProps {
  topic: string
  onReset: () => void
}

type DebateData = DebateResponse & { isLoading: boolean }

const createEmptyDebate = (topic: string): DebateData => ({
  threadId: "",
  topic,
  proStance: "",
  conStance: "",
  proArguments: [],
  conArguments: [],
  proRebuttals: [],
  conRebuttals: [],
  verdict: { winner: "tie", reasoning: "", keyPoints: [] },
  finalMarkdown: "",
  isLoading: true,
})

export function DebateContainer({ topic, onReset }: DebateContainerProps) {
  const [debate, setDebate] = useState<DebateData>(() => createEmptyDebate(topic))
  const [activeTab, setActiveTab] = useState<"debate" | "verdict">("debate")
  const [error, setError] = useState<string | null>(null)
  const [requestId, setRequestId] = useState(0)

  useEffect(() => {
    if (!topic) return

    let isMounted = true
    const controller = new AbortController()

    setDebate(createEmptyDebate(topic))
    setActiveTab("debate")
    setError(null)

    createDebate(topic, { signal: controller.signal })
      .then((data) => {
        if (!isMounted) return
        setDebate({ ...data, isLoading: false })
      })
      .catch((err: unknown) => {
        if (!isMounted) return
        const isAbortError =
          (err instanceof DOMException && err.name === "AbortError") ||
          (err instanceof Error && err.name === "AbortError")
        if (isAbortError) return
        const message = err instanceof Error ? err.message : "Failed to generate the debate."
        setError(message)
        setDebate((prev) => ({ ...prev, isLoading: false }))
      })

    return () => {
      isMounted = false
      controller.abort()
    }
  }, [topic, requestId])

  const handleRetry = () => setRequestId((prev) => prev + 1)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground line-clamp-2">{topic}</h1>
          </div>
          <Button variant="outline" size="sm" onClick={onReset} className="ml-4 gap-2 bg-transparent">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">New Debate</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
        <div className="flex gap-2 border-b border-border/50">
          <button
            onClick={() => setActiveTab("debate")}
            className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 -mb-[2px] ${
              activeTab === "debate"
                ? "text-primary border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            Debate
          </button>
          <button
            onClick={() => setActiveTab("verdict")}
            className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 -mb-[2px] ${
              activeTab === "verdict"
                ? "text-primary border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            Verdict
          </button>
        </div>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <Alert variant="destructive">
            <AlertTitle>Unable to generate debate</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <div className="mt-4">
            <Button onClick={handleRetry} disabled={debate.isLoading}>
              Try again
            </Button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {activeTab === "debate" && (
          <div className="grid md:grid-cols-2 gap-6">
            <DebateSide
              stance={debate.proStance}
              arguments={debate.proArguments}
              rebuttals={debate.proRebuttals}
              isLoading={debate.isLoading}
              side="pro"
            />
            <DebateSide
              stance={debate.conStance}
              arguments={debate.conArguments}
              rebuttals={debate.conRebuttals}
              isLoading={debate.isLoading}
              side="con"
            />
          </div>
        )}

        {activeTab === "verdict" && <DebateVerdict verdict={debate.verdict} isLoading={debate.isLoading} />}
      </div>
    </div>
  )
}
