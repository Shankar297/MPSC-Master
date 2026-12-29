import { Link } from "react-router-dom"
import type { Subject } from "@/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Landmark, Globe, Microscope, TrendingUp } from "lucide-react"

// Map string icons to Lucide components for our sample data
const IconMap: Record<string, React.ElementType> = {
  book: BookOpen,
  landmark: Landmark,
  globe: Globe,
  microscope: Microscope,
  trending: TrendingUp
}

const ColorMap: Record<string, string> = {
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  green: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  purple: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
}

interface SubjectCardProps {
  subject: Subject
  progress?: number
}

export function SubjectCard({ subject, progress = 0 }: SubjectCardProps) {
  const Icon = IconMap[subject.icon] || BookOpen
  const colorClass = ColorMap[subject.color] || ColorMap.blue

  return (
    <Link to={`/subjects/${subject.id}`}>
      <Card className="hover:shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer bg-card/50 backdrop-blur-sm border-muted">
        <CardHeader className="flex flex-row items-center gap-4 pb-2">
          <div className={`p-3 rounded-2xl border ${colorClass}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="text-xl">{subject.name}</CardTitle>
            <CardDescription className="line-clamp-1">{subject.description}</CardDescription>
            {subject.targetExams && subject.targetExams.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {subject.targetExams.map((exam, i) => (
                  <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">
                    {exam}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 mt-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{subject.totalTopics} Topics</span>
              <span>{subject.totalLessons} Lessons</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span>Progress</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
