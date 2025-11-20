"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles } from "lucide-react"

interface TopicInputProps {
  onSubmit: (topic: string) => void | Promise<void>
}

export function TopicInput({ onSubmit }: TopicInputProps) {
  const [topic, setTopic] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedTopic = topic.trim()
    if (!trimmedTopic) return

    setIsLoading(true)
    try {
      await Promise.resolve(onSubmit(trimmedTopic))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-primary/10 rounded-lg">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
        </div>
        <CardTitle className="text-3xl md:text-4xl">AI Debate Arena</CardTitle>
        <CardDescription className="text-lg">
          Enter any topic and watch two AI agents debate opposing viewpoints
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="e.g., Should AI be regulated? Is remote work better than office work?"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="text-base h-12 bg-background/50 border-border/50"
            autoFocus
          />
          <Button type="submit" disabled={!topic.trim() || isLoading} className="w-full h-11 font-semibold">
            {isLoading ? "Starting Debate..." : "Start Debate"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
