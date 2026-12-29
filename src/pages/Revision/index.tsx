import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { StorageService } from "@/services/storage"
import { DataFetcher } from "@/services/dataFetcher"
import type { BookmarkData, Lesson } from "@/types"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, BrainCircuit, Target, Lightbulb, PlayCircle, Clock } from "lucide-react"

export default function RevisionHub() {
  const [bookmarks, setBookmarks] = useState<BookmarkData | null>(null)
  const [bookmarkedLessons, setBookmarkedLessons] = useState<Lesson[]>([])
  
  useEffect(() => {
    const data = StorageService.getBookmarks()
    setBookmarks(data)
    
    // Fetch only bookmarked lessons to display
    async function fetchBookmarkedLessons() {
      try {
        const allLessons = await DataFetcher.fetchLessons()
        setBookmarkedLessons(allLessons.filter(l => data.lessons.includes(l.id)))
      } catch(e) {
        console.error(e)
      }
    }
    fetchBookmarkedLessons()
  }, [])

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Revision Hub</h1>
        <p className="text-muted-foreground mt-2">
          Your centralized command center for memory retention. Review flashcards and saved notes.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Flashcards Access */}
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl">Spaced Repetition</CardTitle>
            </div>
            <p className="text-muted-foreground text-sm">
              Review your daily due flashcards. The algorithm optimizes your retention by showing you harder cards more frequently.
            </p>
          </CardHeader>
          <CardContent>
            <Link to="/flashcards">
              <Button size="lg" className="w-full gap-2">
                <PlayCircle className="h-5 w-5" /> Start Daily Review
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full">
              <BookOpen className="h-8 w-8 text-blue-500 mb-2" />
              <div className="text-3xl font-bold">{bookmarks?.lessons.length || 0}</div>
              <div className="text-sm text-muted-foreground">Bookmarked Lessons</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full">
              <Target className="h-8 w-8 text-green-500 mb-2" />
              <div className="text-3xl font-bold">{bookmarks?.pyqs.length || 0}</div>
              <div className="text-sm text-muted-foreground">Saved PYQs</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bookmarked Lessons */}
      <div className="space-y-4 pt-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Lightbulb className="h-6 w-6 text-amber-500" /> Bookmarked Lessons
        </h2>
        {bookmarkedLessons.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground border-2 border-dashed rounded-xl">
            You haven't bookmarked any lessons yet. 
            <br/> Click the bookmark icon while reading a lesson to save it here.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {bookmarkedLessons.map(lesson => (
              <Link to={`/lesson/${lesson.id}`} key={lesson.id}>
                <Card className="hover:border-primary/50 transition-colors h-full cursor-pointer">
                  <CardHeader className="p-4">
                    <CardTitle className="text-lg">{lesson.title}</CardTitle>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3"/> {lesson.duration}</span>
                      <span className="capitalize">{lesson.difficulty}</span>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
