"use client"

import { useState } from "react"
import { DebateContainer } from "@/components/debate-container"
import { TopicInput } from "@/components/topic-input"

export default function Home() {
  const [debateTopic, setDebateTopic] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!debateTopic ? (
        <div className="flex items-center justify-center min-h-screen px-4">
          <TopicInput onSubmit={setDebateTopic} />
        </div>
      ) : (
        <DebateContainer topic={debateTopic} onReset={() => setDebateTopic(null)} />
      )}
    </div>
  )
}
