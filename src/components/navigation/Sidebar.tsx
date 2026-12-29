import { useState, useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { differenceInDays } from "date-fns"
import { DataFetcher } from "@/services/dataFetcher"
import type { ExamDate } from "@/types"
import { cn } from "@/lib/utils"
import { 
  BookOpen, 
  LayoutDashboard, 
  Library, 
  Settings, 
  CalendarDays,
  Bookmark
} from "lucide-react"

const navItems = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Subjects", href: "/subjects", icon: BookOpen },
  { title: "Revision", href: "/revision", icon: CalendarDays },
  { title: "Flashcards", href: "/flashcards", icon: Library },
  { title: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { title: "Official Data", href: "/official-hub", icon: BookOpen },
  { title: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const location = useLocation()
  const [closestExam, setClosestExam] = useState<ExamDate | null>(null)

  useEffect(() => {
    DataFetcher.fetchExams()
      .then((data) => {
        if (data && data.exams && data.exams.length > 0) {
          // Find the closest future exam
          const upcoming = data.exams
            .map(exam => ({ ...exam, daysLeft: differenceInDays(new Date(exam.date), new Date()) }))
            .filter(exam => exam.daysLeft >= 0)
            .sort((a, b) => a.daysLeft - b.daysLeft)
          
          if (upcoming.length > 0) {
            setClosestExam(upcoming[0])
          }
        }
      })
      .catch(console.error)
  }, [])

  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-card h-screen sticky top-0">
      <div className="p-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-2xl tracking-tight text-primary">
          <BookOpen className="h-8 w-8 text-blue-600" />
          MPSC Master
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href
          
          return (
            <Link
              key={item.href}
              to={item.href}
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
      
      <div className="p-4 border-t">
        {closestExam ? (
          <div className="bg-primary/5 rounded-xl p-4 text-center">
            <p className="text-sm font-medium mb-1 line-clamp-1">{closestExam.name}</p>
            <p className="text-xs text-muted-foreground">
              {differenceInDays(new Date(closestExam.date), new Date())} Days left
            </p>
          </div>
        ) : (
          <div className="bg-primary/5 rounded-xl p-4 text-center">
            <p className="text-sm font-medium mb-1">Stay Focused</p>
            <p className="text-xs text-muted-foreground">You got this!</p>
          </div>
        )}
      </div>
    </aside>
  )
}
