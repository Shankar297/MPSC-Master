import { useEffect, useState } from "react"
import { DataFetcher } from "@/services/dataFetcher"
import type { PYQ, Subject } from "@/types"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Bookmark, ChevronDown, ChevronUp } from "lucide-react"

export default function PYQBrowser() {
  const [pyqs, setPyqs] = useState<PYQ[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        const [pyqData, subjectData] = await Promise.all([
          DataFetcher.fetchPYQs(),
          DataFetcher.fetchSubjects()
        ])
        setPyqs(pyqData)
        setSubjects(subjectData)
      } catch (error) {
        console.error("Failed to load PYQs", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const getSubjectName = (id: string) => {
    return subjects.find(s => s.id === id)?.name || "Unknown Subject"
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-10 w-48 mb-6" />
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Previous Year Questions</h1>
        <p className="text-muted-foreground">Browse and practice official MPSC questions from past exams.</p>
      </div>

      <div className="space-y-4">
        {pyqs.map((pyq) => {
          const isExpanded = expandedId === pyq.id
          
          return (
            <Card key={pyq.id} className="overflow-hidden">
              <CardHeader className="bg-muted/30 pb-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-xs font-medium">
                      <span className="bg-primary/10 text-primary px-2 py-1 rounded">{pyq.exam} - {pyq.year}</span>
                      <span className="text-muted-foreground">{getSubjectName(pyq.subjectId)}</span>
                    </div>
                    <CardTitle className="text-lg leading-relaxed">{pyq.question}</CardTitle>
                  </div>
                  <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2 mb-4">
                  {pyq.options.map((opt, i) => (
                    <div key={i} className={`p-3 rounded-md border text-sm flex gap-3
                      ${isExpanded && i === pyq.answer ? "border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400 font-medium" : "bg-background"}
                    `}>
                      <span className="text-muted-foreground">{i + 1}.</span> {opt}
                    </div>
                  ))}
                </div>
                
                <Separator className="my-4" />
                
                <div className="flex justify-between items-center">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setExpandedId(isExpanded ? null : pyq.id)}
                    className="text-primary"
                  >
                    {isExpanded ? <><ChevronUp className="h-4 w-4 mr-2" /> Hide Answer</> : <><ChevronDown className="h-4 w-4 mr-2" /> Show Answer & Explanation</>}
                  </Button>
                </div>

                {isExpanded && (
                  <div className="mt-4 p-4 bg-muted rounded-lg text-sm leading-relaxed animate-in slide-in-from-top-2">
                    <span className="font-semibold block mb-1">Explanation:</span>
                    {pyq.explanation}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
