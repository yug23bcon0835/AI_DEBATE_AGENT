"use client"

import { useState, useEffect } from "react"
import { DebateSide } from "@/components/debate-side"
import { DebateVerdict } from "@/components/debate-verdict"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface DebateData {
  proStance: string
  conStance: string
  proArguments: string[]
  conArguments: string[]
  proRebuttals: string[]
  conRebuttals: string[]
  verdict: {
    winner: "pro" | "con" | "tie"
    reasoning: string
    keyPoints: string[]
  }
  isLoading: boolean
}

interface DebateContainerProps {
  topic: string
  onReset: () => void
}

export function DebateContainer({ topic, onReset }: DebateContainerProps) {
  const [debate, setDebate] = useState<DebateData>({
    proStance: "",
    conStance: "",
    proArguments: [],
    conArguments: [],
    proRebuttals: [],
    conRebuttals: [],
    verdict: { winner: "tie", reasoning: "", keyPoints: [] },
    isLoading: true,
  })
  const [activeTab, setActiveTab] = useState<"debate" | "verdict">("debate")

  useEffect(() => {
    const simulateDebate = async () => {
      // Simulate API call to your langchain backend
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Mock data - replace with actual API call
      const mockDebate: DebateData = {
        proStance: "AI regulation is essential for society.",
        conStance: "AI should develop freely with minimal regulation.",
        proArguments: [
          "Regulation ensures safety and prevents misuse of powerful AI systems",
          "Without oversight, AI could perpetuate bias and discrimination",
          "Clear guidelines protect worker rights in an AI-driven economy",
        ],
        conArguments: [
          "Over-regulation stifles innovation and competition",
          "Market forces naturally incentivize responsible AI development",
          "Existing laws can address AI-related harms without new regulations",
        ],
        proRebuttals: [
          "Innovation without guardrails has historically led to societal harm",
          "Market incentives alone cannot address existential risks",
          "Existing laws lack the specificity needed for AI governance",
        ],
        conRebuttals: [
          "Regulation often lags behind technology, making it ineffective",
          "Heavy-handed rules disadvantage smaller companies and startups",
          "International coordination is impossible, making rules unenforceable",
        ],
        verdict: {
          winner: "pro",
          reasoning:
            "While innovation is important, the potential risks of unregulated AI justify a balanced regulatory framework.",
          keyPoints: [
            "Safety considerations outweigh pure innovation speed",
            "Regulation and innovation are not mutually exclusive",
            "International cooperation on AI governance is achievable",
          ],
        },
        isLoading: false,
      }

      setDebate(mockDebate)
    }

    simulateDebate()
  }, [topic])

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
