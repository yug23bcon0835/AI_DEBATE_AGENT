"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Award } from "lucide-react"

interface Verdict {
  winner: "pro" | "con" | "tie"
  reasoning: string
  keyPoints: string[]
}

interface DebateVerdictProps {
  verdict: Verdict
  isLoading: boolean
}

export function DebateVerdict({ verdict, isLoading }: DebateVerdictProps) {
  const winnerLabel = {
    pro: "Pro Position",
    con: "Con Position",
    tie: "Tie",
  }[verdict.winner]

  const winnerColor = {
    pro: "bg-pro/10 border-pro/20 text-pro",
    con: "bg-con/10 border-con/20 text-con",
    tie: "bg-muted/20 border-border text-foreground",
  }[verdict.winner]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Winner */}
      <Card className={`border transition-all ${winnerColor}`}>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6" />
            <CardTitle>Debate Winner</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-12 w-48" /> : <p className="text-2xl font-bold">{winnerLabel}</p>}
        </CardContent>
      </Card>

      {/* Reasoning */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Reasoning</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : (
            <p className="text-foreground/90 leading-relaxed text-base">{verdict.reasoning}</p>
          )}
        </CardContent>
      </Card>

      {/* Key Points */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Key Takeaways</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {isLoading ? (
              <>
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-3/4" />
              </>
            ) : (
              verdict.keyPoints.map((point, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-foreground/90 pt-0.5">{point}</span>
                </li>
              ))
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
