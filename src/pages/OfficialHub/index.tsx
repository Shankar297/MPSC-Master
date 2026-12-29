import { useEffect, useState } from "react"
import { differenceInDays } from "date-fns"
import { DataFetcher } from "@/services/dataFetcher"
import type { ExamDate } from "@/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, ExternalLink, BellRing, Link as LinkIcon, Building2 } from "lucide-react"

export default function OfficialHub() {
  const [examData, setExamData] = useState<{lastUpdated: string, exams: ExamDate[]} | null>(null)
  
  useEffect(() => {
    DataFetcher.fetchExams().then(setExamData).catch(console.error)
  }, [])

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-primary/10 rounded-lg text-primary">
          <Building2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Official Data Hub</h1>
          <p className="text-muted-foreground mt-1">
            Stay updated with official MPSC schedules, notifications, and portals.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* EXAMS CARD */}
        <Card className="col-span-1 shadow-sm">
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
                <div key={exam.id} className="flex justify-between items-center p-4 rounded-xl border bg-card/50 hover:bg-accent/30 transition-colors">
                  <div>
                    <p className="font-semibold text-lg">{exam.name}</p>
                    <p className="text-sm text-muted-foreground mt-1">{new Date(exam.date).toLocaleDateString()} • {exam.type}</p>
                  </div>
                  <div className={`text-right ${isClose ? 'text-orange-500 font-bold' : isPast ? 'text-muted-foreground' : 'text-primary font-medium'}`}>
                    <div className="text-2xl">{isPast ? 'Passed' : `${daysLeft} Days`}</div>
                    {!isPast && <div className="text-xs uppercase tracking-wider opacity-80">Remaining</div>}
                  </div>
                </div>
              )
            }) : (
              <div className="text-center py-8 border rounded-xl border-dashed">
                <p className="text-sm text-muted-foreground">No upcoming exams found.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* OFFICIAL LINKS CARD */}
        <Card className="col-span-1 border-primary/20 bg-primary/5 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <BellRing className="h-5 w-5" /> Official Resources
            </CardTitle>
            <CardDescription>Direct links to MPSC government portals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <a href="https://mpsc.gov.in/home" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-background hover:bg-primary/10 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <LinkIcon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-semibold">Official Website</span>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
            <a href="https://mpsconline.gov.in/candidate" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-background hover:bg-primary/10 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <LinkIcon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-semibold">Online Application System</span>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
            <a href="https://mpsc.gov.in/download_admitcard" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-background hover:bg-primary/10 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <LinkIcon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-semibold">Admit Card Download</span>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
            <a href="https://mpsc.gov.in/answer_keys_of_examinations/45" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-background hover:bg-primary/10 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <LinkIcon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-semibold">Official Answer Keys</span>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
            <a href="https://mpsc.gov.in/prev_que_papers/9" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-background hover:bg-primary/10 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <LinkIcon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-semibold">Previous Question Papers</span>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
            <a href="https://mpsc.gov.in/examination_syllabus/18" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl border border-primary/20 bg-background hover:bg-primary/10 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <LinkIcon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-semibold">Examination Syllabus</span>
              </div>
              <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
