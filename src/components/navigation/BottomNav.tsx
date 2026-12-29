import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { 
  BookOpen, 
  LayoutDashboard, 
  CalendarDays,
  Search
} from "lucide-react"

const navItems = [
  { title: "Home", href: "/", icon: LayoutDashboard },
  { title: "Subjects", href: "/subjects", icon: BookOpen },
  { title: "Search", href: "/search", icon: Search },
  { title: "Revision", href: "/revision", icon: CalendarDays },
]

export function BottomNav() {
  const location = useLocation()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 text-muted-foreground transition-colors",
                isActive && "text-primary font-medium"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px]">{item.title}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
