import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { DataFetcher } from "@/services/dataFetcher"
import { StorageService } from "@/services/storage"
import type { Topic, Lesson, UserProgress } from "@/types"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PlayCircle, CheckCircle2, ChevronLeft, Clock } from "lucide-react"

export default function TopicDetail() {
  const { topicId } = useParams<{ topicId: string }>()
  const [topic, setTopic] = useState<Topic | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      if (!topicId) return
      try {
        const [allTopics, allLessons] = await Promise.all([
          DataFetcher.fetchTopics(),
          DataFetcher.fetchLessons()
        ])
        
        const foundTopic = allTopics.find(t => t.id === topicId)
        if (foundTopic) {
          setTopic(foundTopic)
          setLessons(allLessons.filter(l => l.topicId === topicId))
        }
        setProgress(StorageService.getProgress())
      } catch (error) {
        console.error("Failed to load topic details:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [topicId])

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <div className="space-y-4 mt-8">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </div>
    )
  }

  if (!topic) {
    return <div className="p-8 text-center text-muted-foreground">Topic not found</div>
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col gap-4">
        <Link to={`/subjects/${topic.subjectId}`} className="flex items-center text-sm text-muted-foreground hover:text-primary w-fit">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to Subject
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{topic.name}</h1>
          <p className="text-lg text-muted-foreground mt-2">{topic.description}</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold tracking-tight mb-4">Lessons</h3>
        {lessons.length === 0 ? (
          <p className="text-muted-foreground">No lessons available for this topic yet.</p>
        ) : (
          lessons.map((lesson) => {
            const isCompleted = progress?.completedLessons.includes(lesson.id)

            return (
              <Card key={lesson.id} className={`group hover:border-primary/50 transition-colors ${isCompleted ? 'bg-primary/5' : ''}`}>
                <CardHeader className="p-4 md:p-6 flex flex-row items-center justify-between space-y-0">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : (
                        <PlayCircle className="h-5 w-5 text-muted-foreground" />
                      )}
                      <CardTitle className="text-lg">{lesson.title}</CardTitle>
                    </div>
                    <CardDescription className="ml-8 flex items-center gap-4">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3"/> {lesson.duration}</span>
                      <span className="capitalize px-2 py-0.5 rounded-full bg-secondary text-xs">{lesson.difficulty}</span>
                    </CardDescription>
                  </div>
                  <Link to={`/lesson/${lesson.id}`}>
                    <Button variant={isCompleted ? "outline" : "default"}>
                      {isCompleted ? "Review" : "Start"}
                    </Button>
                  </Link>
                </CardHeader>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
