import type { Subject, Topic, Lesson, MCQ, PYQ, Flashcard } from "@/types"

export const DataFetcher = {
  async fetchSubjects(): Promise<Subject[]> {
    const response = await fetch('/data/subjects.json')
    if (!response.ok) throw new Error('Failed to fetch subjects')
    return response.json()
  },

  async fetchTopics(): Promise<Topic[]> {
    const response = await fetch('/data/topics.json')
    if (!response.ok) throw new Error('Failed to fetch topics')
    return response.json()
  },

  async fetchLessons(): Promise<Lesson[]> {
    const response = await fetch('/data/lessons.json')
    if (!response.ok) throw new Error('Failed to fetch lessons')
    return response.json()
  },

  async fetchMCQs(): Promise<MCQ[]> {
    const response = await fetch('/data/mcqs.json')
    if (!response.ok) throw new Error('Failed to fetch mcqs')
    return response.json()
  },

  async fetchPYQs(): Promise<PYQ[]> {
    const response = await fetch('/data/pyqs.json')
    if (!response.ok) throw new Error('Failed to fetch pyqs')
    return response.json()
  },

  async fetchFlashcards(): Promise<Flashcard[]> {
    const response = await fetch('/data/flashcards.json')
    if (!response.ok) throw new Error('Failed to fetch flashcards')
    return response.json()
  },

  async fetchExams(): Promise<import('@/types').ExamResponse> {
    const response = await fetch('/data/exams.json')
    if (!response.ok) throw new Error('Failed to fetch exams')
    return response.json()
  }
}
