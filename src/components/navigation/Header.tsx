import { useState, useEffect, useRef } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { DataFetcher } from "@/services/dataFetcher"
import type { Subject, Topic, Lesson } from "@/types"
import { Search, Bell, BookOpen, Layers, Target, Menu, LayoutDashboard, Library, CalendarDays, Bookmark, Settings as SettingsIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const navItems = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Subjects", href: "/subjects", icon: BookOpen },
  { title: "Revision", href: "/revision", icon: CalendarDays },
  { title: "Flashcards", href: "/flashcards", icon: Library },
  { title: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { title: "Official Data", href: "/official-hub", icon: BookOpen },
  { title: "Settings", href: "/settings", icon: SettingsIcon },
]

export function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [isMobileSearchMode, setIsMobileSearchMode] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [results, setResults] = useState<{ type: string, id: string, name: string }[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Quick dirty fuzzy search state
  const [db, setDb] = useState<{ subjects: Subject[], topics: Topic[], lessons: Lesson[] }>({
    subjects: [], topics: [], lessons: []
  })

  useEffect(() => {
    async function loadData() {
      try {
        const [subjects, topics, lessons] = await Promise.all([
          DataFetcher.fetchSubjects(),
          DataFetcher.fetchTopics(),
          DataFetcher.fetchLessons()
        ])
        setDb({ subjects, topics, lessons })
      } catch (e) { console.error(e) }
    }
    loadData()
  }, [])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setIsOpen(false)
      return
    }

    const q = query.toLowerCase()
    const matches: { type: string, id: string, name: string }[] = []

    // Search Subjects
    db.subjects.forEach(s => {
      if (s.name.toLowerCase().includes(q)) matches.push({ type: 'subject', id: s.id, name: s.name })
    })

    // Search Topics
    db.topics.forEach(t => {
      if (t.name.toLowerCase().includes(q)) matches.push({ type: 'topic', id: t.id, name: t.name })
    })

    // Search Lessons
    db.lessons.forEach(l => {
      if (l.title.toLowerCase().includes(q)) matches.push({ type: 'lesson', id: l.id, name: l.title })
    })

    setResults(matches.slice(0, 8)) // Limit to 8 results
    setIsOpen(matches.length > 0)
  }, [query, db])

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSelect = (result: any) => {
    setIsOpen(false)
    setQuery("")
    if (result.type === 'subject') navigate(`/subjects/${result.id}`)
    if (result.type === 'topic') navigate(`/topic/${result.id}`)
    if (result.type === 'lesson') navigate(`/lesson/${result.id}`)
  }

  const getIcon = (type: string) => {
    if (type === 'subject') return <BookOpen className="h-4 w-4 text-blue-500" />
    if (type === 'topic') return <Layers className="h-4 w-4 text-amber-500" />
    return <Target className="h-4 w-4 text-green-500" />
  }

  if (isMobileSearchMode) {
    return (
      <header className="h-16 border-b bg-card flex items-center px-2 sticky top-0 z-50">
        <Button variant="ghost" size="icon" onClick={() => { setIsMobileSearchMode(false); setQuery(""); }}>
          <Search className="h-5 w-5 rotate-90 opacity-0" /> {/* Just to balance spacing, but actually we need a back arrow or we just use text */}
          <span className="text-xl px-2 mb-1">←</span>
        </Button>
        <div className="flex-1 relative" ref={containerRef}>
          <Input 
            type="search" 
            placeholder="Search lessons, topics, subjects..." 
            className="w-full bg-background border-muted h-10"
            value={query}
            autoFocus
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            onFocus={() => query.trim() && setIsOpen(true)}
          />
          {isOpen && (
            <div className="absolute top-full left-0 mt-2 w-full bg-card border rounded-lg shadow-xl overflow-hidden animate-in fade-in-0 zoom-in-95 z-50">
              <div className="max-h-[60vh] overflow-y-auto">
                {results.length > 0 ? results.map((r, i) => (
                  <div 
                    key={i} 
                    onClick={() => { handleSelect(r); setIsMobileSearchMode(false); }}
                    className="p-4 hover:bg-accent cursor-pointer flex items-center gap-3 border-b last:border-0"
                  >
                    <div className="p-1.5 bg-background rounded-md border">
                      {getIcon(r.type)}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{r.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{r.type}</div>
                    </div>
                  </div>
                )) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">No results found.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
    )
  }

  return (
    <header className="h-16 border-b bg-card/50 backdrop-blur-md flex items-center justify-between px-4 sticky top-0 z-50">
      <div className="flex items-center flex-1 gap-2" ref={containerRef}>
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] p-0">
            <div className="p-6 border-b">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2 font-bold text-2xl tracking-tight text-primary">
                <BookOpen className="h-8 w-8 text-blue-600" />
                MPSC Master
              </Link>
            </div>
            <nav className="p-4 space-y-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.href
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.title}
                  </Link>
                )
              })}
            </nav>
          </SheetContent>
        </Sheet>

        <div className="relative w-full max-w-md hidden md:flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search lessons, topics, subjects..." 
            className="pl-9 bg-background/50 border-muted"
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            onFocus={() => query.trim() && setIsOpen(true)}
          />
          
          {/* Search Dropdown */}
          {isOpen && (
            <div className="absolute top-full left-0 mt-2 w-full bg-card border rounded-lg shadow-xl overflow-hidden animate-in fade-in-0 zoom-in-95">
              <div className="max-h-[300px] overflow-y-auto">
                {results.map((r, i) => (
                  <div 
                    key={i} 
                    onClick={() => handleSelect(r)}
                    className="p-3 hover:bg-accent cursor-pointer flex items-center gap-3 border-b last:border-0"
                  >
                    <div className="p-1.5 bg-background rounded-md border">
                      {getIcon(r.type)}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{r.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{r.type}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMobileSearchMode(true)}>
          <Search className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => toast({ title: "Notifications Active", description: "You are receiving 3 daily revision reminders." })}>
          <Bell className="h-5 w-5" />
        </Button>
      </div>
    </header>
  )
}
