import { useEffect, useState, useMemo } from "react"
import { Link } from "react-router-dom"
import { StorageService } from "@/services/storage"
import { DataFetcher } from "@/services/dataFetcher"
import type { BookmarkData, Lesson, MCQ, PYQ, Flashcard } from "@/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bookmark, BookOpen, BrainCircuit, Target, Layers } from "lucide-react"

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkData>({
    lessons: [],
    mcqs: [],
    pyqs: [],
    flashcards: [],
  })

  const [lessons, setLessons] = useState<Lesson[]>([])
  const [mcqs, setMCQs] = useState<MCQ[]>([])
  const [pyqs, setPYQs] = useState<PYQ[]>([])
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])

  useEffect(() => {
    // Load saved bookmarks from LocalStorage
    setBookmarks(StorageService.getBookmarks())
    
    // Fetch all available data to map IDs to content
    DataFetcher.fetchLessons().then(setLessons).catch(console.error)
    DataFetcher.fetchMCQs().then(setMCQs).catch(console.error)
    DataFetcher.fetchPYQs().then(setPYQs).catch(console.error)
    DataFetcher.fetchFlashcards().then(setFlashcards).catch(console.error)
  }, [])

  // Filter the full lists down to just what is bookmarked
  const savedLessons = useMemo(() => lessons.filter(l => bookmarks.lessons.includes(l.id)), [lessons, bookmarks.lessons])
  const savedMCQs = useMemo(() => mcqs.filter(m => bookmarks.mcqs.includes(m.id)), [mcqs, bookmarks.mcqs])
  const savedPYQs = useMemo(() => pyqs.filter(p => bookmarks.pyqs.includes(p.id)), [pyqs, bookmarks.pyqs])
  const savedFlashcards = useMemo(() => flashcards.filter(f => bookmarks.flashcards.includes(f.id)), [flashcards, bookmarks.flashcards])

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
          <Bookmark className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bookmarks</h1>
          <p className="text-muted-foreground mt-1">
            All your saved lessons, quizzes, and flashcards in one place.
          </p>
        </div>
      </div>

      <Tabs defaultValue="lessons" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
          <TabsTrigger value="lessons">
            <BookOpen className="h-4 w-4 mr-2 hidden md:block" /> Lessons ({savedLessons.length})
          </TabsTrigger>
          <TabsTrigger value="mcqs">
            <BrainCircuit className="h-4 w-4 mr-2 hidden md:block" /> Quizzes ({savedMCQs.length})
          </TabsTrigger>
          <TabsTrigger value="pyqs">
            <Target className="h-4 w-4 mr-2 hidden md:block" /> PYQs ({savedPYQs.length})
          </TabsTrigger>
          <TabsTrigger value="flashcards">
            <Layers className="h-4 w-4 mr-2 hidden md:block" /> Flashcards ({savedFlashcards.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lessons" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Saved Lessons</CardTitle>
              <CardDescription>Review the detailed topics you wanted to revisit.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {savedLessons.length > 0 ? (
                savedLessons.map(lesson => (
                  <Link key={lesson.id} to={`/lessons/${lesson.id}`} className="block p-4 border rounded-xl hover:bg-accent/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{lesson.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{lesson.summary}</p>
                      </div>
                      <Bookmark className="h-5 w-5 text-indigo-500 fill-indigo-500 shrink-0" />
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">No saved lessons.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mcqs" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Saved MCQs</CardTitle>
              <CardDescription>Tricky questions to practice again.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {savedMCQs.length > 0 ? (
                savedMCQs.map(mcq => (
                  <div key={mcq.id} className="p-4 border rounded-xl hover:bg-accent/10 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium pr-4">{mcq.question}</h3>
                      <Bookmark className="h-5 w-5 text-indigo-500 fill-indigo-500 shrink-0" />
                    </div>
                    <ul className="text-sm space-y-1 text-muted-foreground mt-3 list-decimal list-inside">
                      {mcq.options.map((opt, i) => (
                        <li key={i} className={i === mcq.answer ? "text-green-500 font-medium" : ""}>
                          {opt}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">No saved quizzes.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pyqs" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Saved Previous Year Questions</CardTitle>
              <CardDescription>Official questions you bookmarked for later.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {savedPYQs.length > 0 ? (
                savedPYQs.map(pyq => (
                  <div key={pyq.id} className="p-4 border rounded-xl hover:bg-accent/10 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="pr-4">
                        <span className="text-xs font-semibold text-rose-500 mb-1 block">{pyq.exam} - {pyq.year}</span>
                        <h3 className="font-medium">{pyq.question}</h3>
                      </div>
                      <Bookmark className="h-5 w-5 text-indigo-500 fill-indigo-500 shrink-0" />
                    </div>
                    <ul className="text-sm space-y-1 text-muted-foreground mt-3 list-decimal list-inside">
                      {pyq.options.map((opt, i) => (
                        <li key={i} className={i === pyq.answer ? "text-green-500 font-medium" : ""}>
                          {opt}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">No saved PYQs.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flashcards" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Saved Flashcards</CardTitle>
              <CardDescription>Important facts for rote memorization.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 grid md:grid-cols-2 gap-4">
              {savedFlashcards.length > 0 ? (
                savedFlashcards.map(card => (
                  <div key={card.id} className="p-4 border rounded-xl hover:bg-accent/10 transition-colors col-span-1">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 pr-2">
                        <p className="font-medium text-sm border-b pb-2 mb-2">{card.front}</p>
                        <p className="text-muted-foreground text-sm">{card.back}</p>
                      </div>
                      <Bookmark className="h-5 w-5 text-indigo-500 fill-indigo-500 shrink-0" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground col-span-2">No saved flashcards.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
