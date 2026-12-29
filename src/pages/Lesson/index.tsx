import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { DataFetcher } from "@/services/dataFetcher"
import { StorageService } from "@/services/storage"
import type { Lesson } from "@/types"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { ChevronLeft, CheckCircle2, BookmarkPlus, Edit3, Target, Sparkles, Brain, Clock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function LessonViewer() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [isCompleted, setIsCompleted] = useState(false)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    async function loadData() {
      if (!lessonId) return
      try {
        const allLessons = await DataFetcher.fetchLessons()
        const found = allLessons.find(l => l.id === lessonId)
        setLesson(found || null)

        const progress = StorageService.getProgress()
        setIsCompleted(progress.completedLessons.includes(lessonId))
      } catch (error) {
        console.error("Failed to load lesson:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [lessonId])

  const markCompleted = () => {
    if (!lessonId) return
    const progress = StorageService.getProgress()
    if (!progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId)
      
      // Update subject progress (mock calculation: assuming total lessons)
      // For a real app, we'd calculate completed lessons per subject / total subject lessons
      // Here we just add a small bump for demo purposes
      if (lesson?.subjectId) {
        const currentProg = progress.subjectProgress[lesson.subjectId] || 0
        progress.subjectProgress[lesson.subjectId] = Math.min(100, currentProg + 10)
      }

      StorageService.saveProgress(progress)
      setIsCompleted(true)
      
      toast({
        title: "Lesson Completed! 🎉",
        description: "Your progress has been saved offline.",
      })
    }
  }

  const toggleBookmark = () => {
    if (!lessonId) return
    const bookmarks = StorageService.getBookmarks()
    const index = bookmarks.lessons.indexOf(lessonId)
    
    if (index > -1) {
      bookmarks.lessons.splice(index, 1)
      toast({ description: "Bookmark removed." })
    } else {
      bookmarks.lessons.push(lessonId)
      toast({ description: "Lesson bookmarked for later!" })
    }
    
    StorageService.saveBookmarks(bookmarks)
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-6 w-1/4" />
        <div className="space-y-4 pt-8">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-4 w-full" />)}
        </div>
      </div>
    )
  }

  if (!lesson) {
    return <div className="p-8 text-center text-muted-foreground">Lesson not found</div>
  }

  return (
    <div className="max-w-4xl mx-auto pb-24">
      {/* Header Bar */}
      <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-background/95 backdrop-blur border-b">
        <Link to={`/topic/${lesson.topicId}`}>
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={toggleBookmark}>
            <BookmarkPlus className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Edit3 className="h-4 w-4" />
          </Button>
          <Button 
            variant={isCompleted ? "secondary" : "default"} 
            onClick={markCompleted}
            className="gap-2"
          >
            {isCompleted ? <><CheckCircle2 className="h-4 w-4 text-green-500" /> Completed</> : "Mark Complete"}
          </Button>
        </div>
      </header>

      {/* Content Area */}
      <article className="p-4 md:p-8 space-y-10">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">{lesson.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1 bg-muted px-2 py-1 rounded-md">
              <Clock className="h-4 w-4" /> {lesson.duration}
            </span>
            <span className="capitalize bg-secondary px-2 py-1 rounded-md">
              Difficulty: {lesson.difficulty}
            </span>
          </div>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            {lesson.summary}
          </p>
        </div>

        {lesson.learningObjectives && lesson.learningObjectives.length > 0 && (
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
            <h3 className="flex items-center gap-2 font-semibold text-lg text-primary mb-3">
              <Target className="h-5 w-5" /> Learning Objectives
            </h3>
            <ul className="list-disc list-inside space-y-2 text-foreground/80">
              {lesson.learningObjectives.map((obj, i) => (
                <li key={i}>{obj}</li>
              ))}
            </ul>
          </div>
        )}

        <Separator />

        {/* Markdown Content */}
        <div className="prose prose-slate dark:prose-invert md:prose-lg max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {lesson.explanation}
          </ReactMarkdown>
        </div>

        {/* Special Sections */}
        {(lesson.importantFacts || lesson.memoryTricks) && (
          <div className="grid md:grid-cols-2 gap-6 mt-12">
            {lesson.importantFacts && (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6">
                <h4 className="flex items-center gap-2 font-semibold text-blue-600 dark:text-blue-400 mb-3">
                  <Sparkles className="h-5 w-5" /> Important Facts
                </h4>
                <ul className="list-disc list-inside space-y-2 text-sm">
                  {lesson.importantFacts.map((fact, i) => <li key={i}>{fact}</li>)}
                </ul>
              </div>
            )}
            
            {lesson.memoryTricks && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-6">
                <h4 className="flex items-center gap-2 font-semibold text-amber-600 dark:text-amber-400 mb-3">
                  <Brain className="h-5 w-5" /> Memory Tricks
                </h4>
                <ul className="list-none space-y-4 text-sm">
                  {lesson.memoryTricks.map((trick, i) => (
                    <li key={i} className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                      <ReactMarkdown>{trick}</ReactMarkdown>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  )
}
