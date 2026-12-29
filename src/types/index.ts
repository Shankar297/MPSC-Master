export type Difficulty = 'easy' | 'medium' | 'hard'

export interface Subject {
  id: string
  name: string
  description: string
  icon: string
  totalTopics: number
  totalLessons: number
  color: string
  targetExams?: string[]
}

export interface Topic {
  id: string
  subjectId: string
  name: string
  description: string
  order: number
}

export interface Lesson {
  id: string
  subjectId: string
  topicId: string
  title: string
  duration: string // e.g. "15 mins"
  difficulty: Difficulty
  summary: string
  learningObjectives: string[]
  explanation: string // Markdown or HTML
  examples?: string[]
  images?: string[] // array of paths/URLs
  tables?: Record<string, any>[] 
  mindMap?: string[]
  memoryTricks?: string[]
  importantFacts?: string[]
}

export interface MCQ {
  id: string
  subjectId: string
  topicId: string
  question: string
  options: string[]
  answer: number // index of the correct option
  explanation: string
  difficulty: Difficulty
}

export interface PYQ {
  id: string
  year: number
  exam: string // e.g., 'MPSC Rajyaseva Prelims'
  subjectId: string
  topicId: string
  question: string
  options: string[]
  answer: number // index of the correct option
  explanation: string
}

export interface Flashcard {
  id: string
  subjectId: string
  topicId: string
  front: string // Usually question or term
  back: string // Answer or definition
  difficulty: Difficulty
}

export interface ExamDate {
  id: string
  name: string
  date: string // ISO string YYYY-MM-DD
  type: 'Prelims' | 'Mains' | 'Interview'
  url?: string
}

export interface ExamResponse {
  lastUpdated: string
  exams: ExamDate[]
}

// User Progress Types
export interface UserProgress {
  completedLessons: string[] // Array of lesson IDs
  lastAccessedLesson: string | null
  subjectProgress: Record<string, number> // subjectId -> percentage
}

export interface BookmarkData {
  lessons: string[]
  mcqs: string[]
  pyqs: string[]
  flashcards: string[]
}

export interface UserAnalytics {
  activityHistory: Record<string, number> // 'YYYY-MM-DD' -> number of actions
  quizStats: {
    totalTaken: number
    correctAnswers: number
    incorrectAnswers: number
  }
  timeSpent: number // roughly in minutes
  currentStreak: number
  bestStreak: number
  lastActiveDate: string | null
}

export interface UserSettings {
  language: 'en' | 'mr'
  theme: 'system' | 'light' | 'dark'
  notifications: boolean
}
