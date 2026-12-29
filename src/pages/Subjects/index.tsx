import { useEffect, useState, useMemo } from "react"
import { DataFetcher } from "@/services/dataFetcher"
import { StorageService } from "@/services/storage"
import type { Subject, UserProgress } from "@/types"
import { SubjectCard } from "@/components/cards/SubjectCard"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [filterExam, setFilterExam] = useState<string>("All")

  useEffect(() => {
    async function loadData() {
      try {
        const data = await DataFetcher.fetchSubjects()
        setSubjects(data)
        setProgress(StorageService.getProgress())
      } catch (error) {
        console.error("Failed to load subjects:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const filteredSubjects = useMemo(() => {
    if (filterExam === "All") return subjects
    return subjects.filter(sub => sub.targetExams?.includes(filterExam))
  }, [subjects, filterExam])

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
        <div>
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Syllabus & Subjects</h1>
          <p className="text-muted-foreground mt-2">
            Master the MPSC syllabus subject by subject. Track your progress below.
          </p>
        </div>
        
        <div className="w-full md:w-64 shrink-0">
          <Select value={filterExam} onValueChange={setFilterExam}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Exam" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Exams</SelectItem>
              <SelectItem value="Rajyaseva Prelims">Rajyaseva Prelims</SelectItem>
              <SelectItem value="Rajyaseva Mains">Rajyaseva Mains</SelectItem>
              <SelectItem value="Combine Group B & C">Combine Group B & C</SelectItem>
              <SelectItem value="Combine Group B (Mains)">Combine Group B (Mains)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredSubjects.length === 0 && !loading && (
        <div className="text-center py-12 text-muted-foreground">
          No subjects found for the selected exam.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSubjects.map((subject) => (
          <SubjectCard 
            key={subject.id} 
            subject={subject} 
            progress={progress?.subjectProgress[subject.id] || 0}
          />
        ))}
      </div>
    </div>
  )
}
