import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { differenceInDays } from "date-fns"
import { DataFetcher } from "@/services/dataFetcher"
import { StorageService } from "@/services/storage"
import type { Subject, UserProgress, UserAnalytics, ExamDate } from "@/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { PlayCircle, Target, Flame, BookOpen, Clock, BrainCircuit, Calendar, ExternalLink, BellRing } from "lucide-react"

// Import our new Analytics components
import { ActivityChart } from "@/components/analytics/ActivityChart"
import { SubjectProgressChart } from "@/components/analytics/SubjectProgressChart"

export default function Dashboard() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [examData, setExamData] = useState<{lastUpdated: string, exams: ExamDate[]} | null>(null)
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null)
  
  useEffect(() => {
    DataFetcher.fetchSubjects().then(setSubjects).catch(console.error)
    DataFetcher.fetchExams().then(setExamData).catch(console.error)
    setProgress(StorageService.getProgress())
    setAnalytics(StorageService.getAnalytics())
    
    // Record visit
    StorageService.recordActivity()
  }, [])

  const completedCount = progress?.completedLessons.length || 0
  const streak = analytics?.currentStreak || 0
  
  // Calculate quiz accuracy
  const totalQuiz = analytics?.quizStats.totalTaken || 0
  const correctQuiz = analytics?.quizStats.correctAnswers || 0
  const accuracy = totalQuiz > 0 ? Math.round((correctQuiz / (correctQuiz + (analytics?.quizStats.incorrectAnswers || 0))) * 100) : 0

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, Aspirant! 👋</h1>
          <p className="text-muted-foreground mt-1">
            {streak > 0 
              ? `You're on a ${streak}-day learning streak. Keep it up!` 
              : `Start your learning journey today and build a streak!`}
          </p>
        </div>
      </div>

      {/* KEY METRICS ROW */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
            <BookOpen className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Total lessons finished</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Streak</CardTitle>
            <Flame className={`h-4 w-4 ${streak > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{streak} Days</div>
            <p className="text-xs text-muted-foreground mt-1">
              Personal best: {analytics?.bestStreak || 0} days
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quiz Accuracy</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accuracy}%</div>
            <p className="text-xs text-muted-foreground mt-1">From {totalQuiz} questions attempted</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.timeSpent || 0}m</div>
            <p className="text-xs text-muted-foreground mt-1">
              Estimated active time
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CHARTS ROW */}
      <div className="grid gap-4 md:grid-cols-2">
        {analytics && (
          <ActivityChart activityHistory={analytics.activityHistory} />
        )}
        {progress && subjects.length > 0 && (
          <SubjectProgressChart subjectProgress={progress.subjectProgress} subjects={subjects} />
        )}
      </div>
      
      {/* EXAMS & OFFICIAL LINKS ROW */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-500" /> Upcoming Exams
                </CardTitle>
                <CardDescription>Official MPSC Schedule Countdowns</CardDescription>
              </div>
              {examData && (
                <div className="text-[10px] text-muted-foreground text-right">
                  <p>Last updated: {new Date(examData.lastUpdated).toLocaleDateString()}</p>
                  <p className="text-primary/70">Auto-refreshes daily</p>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {examData?.exams && examData.exams.length > 0 ? examData.exams.map((exam) => {
              const daysLeft = differenceInDays(new Date(exam.date), new Date())
              const isClose = daysLeft > 0 && daysLeft <= 30
              const isPast = daysLeft < 0
              
              return (
                <div key={exam.id} className="flex justify-between items-center p-3 rounded-lg border bg-card/50">
                  <div>
                    <p className="font-semibold">{exam.name}</p>
                    <p className="text-xs text-muted-foreground">{new Date(exam.date).toLocaleDateString()} • {exam.type}</p>
                  </div>
                  <div className={`text-right ${isClose ? 'text-orange-500 font-bold' : isPast ? 'text-muted-foreground' : 'text-primary font-medium'}`}>
                    <div className="text-lg">{isPast ? 'Passed' : `${daysLeft} Days`}</div>
                    {!isPast && <div className="text-[10px] uppercase tracking-wider opacity-80">Remaining</div>}
                  </div>
                </div>
              )
            }) : (
              <p className="text-sm text-muted-foreground">No upcoming exams found.</p>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <BellRing className="h-5 w-5" /> Official Resources
            </CardTitle>
            <CardDescription>Direct links to MPSC government portals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <a href="https://mpsc.gov.in/home" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-background hover:bg-primary/10 transition-colors">
              <span className="font-medium text-sm">Official Website</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
            <a href="https://mpsconline.gov.in/candidate" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-background hover:bg-primary/10 transition-colors">
              <span className="font-medium text-sm">Online Application System</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
            <a href="https://mpsc.gov.in/download_admitcard" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-background hover:bg-primary/10 transition-colors">
              <span className="font-medium text-sm">Admit Card Download</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
            <a href="https://mpsc.gov.in/answer_keys_of_examinations/45" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-background hover:bg-primary/10 transition-colors">
              <span className="font-medium text-sm">Official Answer Keys</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
              <a href="https://mpsc.gov.in/prev_que_papers/9" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-background hover:bg-primary/10 transition-colors">
              <span className="font-medium text-sm">Previous Question Papers</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
              <a href="https://mpsc.gov.in/examination_syllabus/18" target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-background hover:bg-primary/10 transition-colors">
              <span className="font-medium text-sm">Examination Syllabus</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
          </CardContent>
        </Card>
      </div>

      {/* ACTION ROW */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>Continue Learning</CardTitle>
            <CardDescription>
              Jump back into your syllabus and keep pushing forward.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subjects.slice(0, 3).map((subject) => {
              const subjProgress = progress?.subjectProgress[subject.id] || 0
              return (
                <Link key={subject.id} to={`/subjects/${subject.id}`}>
                  <div className="flex items-center gap-4 rounded-lg border p-4 bg-card hover:bg-accent/50 transition-colors cursor-pointer mb-3">
                    <div className={`bg-${subject.color || 'primary'}/10 p-3 rounded-full`}>
                      <PlayCircle className={`h-6 w-6 text-${subject.color || 'primary'}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-muted-foreground">{subject.name}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Progress value={subjProgress} className="h-2 flex-1" />
                        <span className="text-xs font-semibold">{subjProgress}%</span>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/subjects" className="w-full block">
              <Button className="w-full justify-start" variant="outline" size="lg">
                <BookOpen className="mr-3 h-5 w-5" /> Browse Syllabus
              </Button>
            </Link>
            <Link to="/quiz" className="w-full block">
              <Button className="w-full justify-start" variant="outline" size="lg">
                <BrainCircuit className="mr-3 h-5 w-5 text-indigo-500" /> Start Random Quiz
              </Button>
            </Link>
            <Link to="/pyqs" className="w-full block">
              <Button className="w-full justify-start" variant="outline" size="lg">
                <Target className="mr-3 h-5 w-5 text-rose-500" /> Solve PYQs
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
