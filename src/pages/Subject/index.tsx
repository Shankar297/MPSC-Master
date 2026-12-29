import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { DataFetcher } from "@/services/dataFetcher"
import { StorageService } from "@/services/storage"
import type { Subject, Topic, UserProgress } from "@/types"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronRight } from "lucide-react"

export default function SubjectDetail() {
  const { subjectId } = useParams<{ subjectId: string }>()
  const [subject, setSubject] = useState<Subject | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!subjectId) return
      try {
        const [allSubjects, allTopics] = await Promise.all([
          DataFetcher.fetchSubjects(),
          DataFetcher.fetchTopics()
        ])
        
        const foundSubject = allSubjects.find(s => s.id === subjectId)
        if (foundSubject) {
          setSubject(foundSubject)
          setTopics(allTopics.filter(t => t.subjectId === subjectId).sort((a, b) => a.order - b.order))
        }
        setProgress(StorageService.getProgress())
      } catch (error) {
        console.error("Failed to load subject details:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [subjectId])

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </div>
    )
  }

  if (!subject) {
    return <div className="p-8 text-center text-muted-foreground">Subject not found</div>
  }

  const subjectProgress = progress?.subjectProgress[subject.id] || 0

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link to="/subjects" className="hover:text-primary transition-colors">Subjects</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">{subject.name}</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">{subject.name}</h1>
          <p className="text-lg text-muted-foreground mt-2">{subject.description}</p>
        </div>
        <div className="bg-card p-4 rounded-xl border min-w-[200px]">
          <div className="text-sm font-medium text-muted-foreground mb-1">Overall Progress</div>
          <div className="text-3xl font-bold text-primary">{subjectProgress}%</div>
        </div>
      </div>

      {/* Topics List */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold tracking-tight mb-4">Course Topics</h3>
        {topics.length === 0 ? (
          <p className="text-muted-foreground">No topics available yet.</p>
        ) : (
          topics.map((topic) => (
            <Card key={topic.id} className="group hover:border-primary/50 transition-colors">
              <CardHeader className="p-4 md:p-6 flex flex-row items-center justify-between space-y-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-medium">
                      {topic.order}
                    </span>
                    <CardTitle className="text-lg">{topic.name}</CardTitle>
                  </div>
                  <CardDescription className="ml-8">{topic.description}</CardDescription>
                </div>
                <Link to={`/topic/${topic.id}`}>
                  <Button variant="ghost" size="icon" className="group-hover:bg-primary/10 group-hover:text-primary">
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </Link>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
