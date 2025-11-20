"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CheckCircle2, XCircle } from "lucide-react"

interface DebateSideProps {
  stance: string
  arguments: string[]
  rebuttals: string[]
  isLoading: boolean
  side: "pro" | "con"
}

export function DebateSide({ stance, arguments: args, rebuttals, isLoading, side }: DebateSideProps) {
  const isPro = side === "pro"
  const bgColor = isPro ? "bg-pro/5 border-pro/20" : "bg-con/5 border-con/20"
  const accentColor = isPro ? "text-pro" : "text-con"
  const icon = isPro ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />

  return (
    <div className="space-y-4">
      {/* Stance Card */}
      <Card className={`border ${bgColor} transition-all hover:shadow-lg`}>
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className={accentColor}>{icon}</div>
            <div className="flex-1">
              <CardTitle className="text-lg">{isPro ? "Pro Position" : "Con Position"}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : (
            <p className="text-foreground text-base leading-relaxed">{stance}</p>
          )}
        </CardContent>
      </Card>

      {/* Arguments */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Main Arguments</h3>
        <div className="space-y-2">
          {isLoading ? (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </>
          ) : (
            args.map((arg, idx) => (
              <Card key={idx} className="bg-card/50 border-border/50 hover:border-border/80 transition-colors">
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${isPro ? "bg-pro" : "bg-con"}`} />
                    <p className="text-sm text-foreground">{arg}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Rebuttals */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Rebuttals</h3>
        <div className="space-y-2">
          {isLoading ? (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </>
          ) : (
            rebuttals.map((reb, idx) => (
              <Card key={idx} className="bg-card/30 border-border/30 hover:border-border/50 transition-colors">
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <div
                      className={`w-1.5 h-1.5 rounded-full mt-2.5 flex-shrink-0 ${isPro ? "bg-pro/60" : "bg-con/60"}`}
                    />
                    <p className="text-sm text-foreground/80">{reb}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
