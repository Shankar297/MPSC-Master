import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { DataFetcher } from "@/services/dataFetcher"
import type { MCQ } from "@/types"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, XCircle, ChevronRight, Trophy, ArrowLeft, RefreshCcw } from "lucide-react"

export default function QuizEngine() {
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<MCQ[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadQuiz() {
      try {
        const data = await DataFetcher.fetchMCQs()
        // Randomize questions for the quiz
        setQuestions([...data].sort(() => 0.5 - Math.random()).slice(0, 10))
      } catch (error) {
        console.error("Failed to load MCQs", error)
      } finally {
        setLoading(false)
      }
    }
    loadQuiz()
  }, [])

  const handleSelect = (index: number) => {
    if (selectedOption !== null) return // Prevent multiple selections
    setSelectedOption(index)
    if (index === questions[currentIndex].answer) {
      setScore(s => s + 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1)
      setSelectedOption(null)
    } else {
      setIsFinished(true)
    }
  }

  const handleRestart = () => {
    // Basic restart logic
    setQuestions([...questions].sort(() => 0.5 - Math.random()))
    setCurrentIndex(0)
    setSelectedOption(null)
    setScore(0)
    setIsFinished(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="space-y-4 w-full max-w-2xl p-4">
          <Skeleton className="h-8 w-1/3 mx-auto" />
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    )
  }

  if (questions.length === 0) {
    return <div className="p-8 text-center text-muted-foreground">No questions available.</div>
  }

  if (isFinished) {
    const percentage = Math.round((score / questions.length) * 100)
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-4 text-center animate-in zoom-in-95 duration-500">
        <div className="bg-primary/10 p-6 rounded-full mb-6">
          <Trophy className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Quiz Completed!</h1>
        <p className="text-xl text-muted-foreground mb-8">
          You scored <span className="font-bold text-foreground">{score}</span> out of {questions.length} ({percentage}%)
        </p>
        
        <div className="flex gap-4">
          <Button variant="outline" onClick={() => navigate("/")} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Home
          </Button>
          <Button onClick={handleRestart} className="gap-2">
            <RefreshCcw className="h-4 w-4" /> Try Again
          </Button>
        </div>
      </div>
    )
  }

  const currentQ = questions[currentIndex]
  const isAnswered = selectedOption !== null
  const progress = ((currentIndex) / questions.length) * 100

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
        <span>Question {currentIndex + 1} of {questions.length}</span>
        <span className="capitalize px-2 py-1 bg-secondary rounded">{currentQ.difficulty}</span>
      </div>
      <Progress value={progress} className="h-2 mb-8" />

      <Card className="border-2">
        <CardHeader className="bg-muted/30 pb-6 border-b">
          <CardTitle className="text-xl md:text-2xl leading-relaxed font-semibold">
            {currentQ.question}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 space-y-3">
          {currentQ.options.map((option, idx) => {
            let stateClass = "hover:bg-accent hover:border-primary/50 cursor-pointer"
            let Icon = null

            if (isAnswered) {
              if (idx === currentQ.answer) {
                stateClass = "bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-400 font-medium"
                Icon = <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
              } else if (idx === selectedOption) {
                stateClass = "bg-destructive/10 border-destructive/50 text-destructive font-medium"
                Icon = <XCircle className="h-5 w-5 text-destructive shrink-0" />
              } else {
                stateClass = "opacity-50 cursor-not-allowed"
              }
            }

            return (
              <div 
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`p-4 rounded-xl border-2 transition-all flex justify-between items-center ${stateClass}`}
              >
                <div className="flex gap-3">
                  <span className="text-muted-foreground font-medium">{String.fromCharCode(65 + idx)}.</span>
                  <span>{option}</span>
                </div>
                {Icon}
              </div>
            )
          })}

          {isAnswered && (
            <div className="mt-6 p-4 bg-muted rounded-xl animate-in slide-in-from-bottom-4">
              <span className="font-semibold block mb-1">Explanation:</span>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="bg-muted/30 p-4 border-t flex justify-end">
          <Button 
            size="lg" 
            onClick={handleNext} 
            disabled={!isAnswered}
            className="w-full md:w-auto gap-2"
          >
            {currentIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"} <ChevronRight className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
