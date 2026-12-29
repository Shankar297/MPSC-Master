import type { UserProgress, BookmarkData, UserSettings, UserAnalytics } from "@/types"

const PREFIX = "mpsc_"
const KEYS = {
  PROGRESS: `${PREFIX}progress`,
  BOOKMARKS: `${PREFIX}bookmarks`,
  SETTINGS: `${PREFIX}settings`,
  NOTES: `${PREFIX}notes`,
  REVISION: `${PREFIX}revision`,
  ANALYTICS: `${PREFIX}analytics`,
}

// Initial Data States
const defaultProgress: UserProgress = {
  completedLessons: [],
  lastAccessedLesson: null,
  subjectProgress: {},
}

const defaultBookmarks: BookmarkData = {
  lessons: [],
  mcqs: [],
  pyqs: [],
  flashcards: [],
}

const defaultSettings: UserSettings = {
  language: 'en',
  theme: 'system',
  notifications: true,
}

const defaultAnalytics: UserAnalytics = {
  activityHistory: {},
  quizStats: {
    totalTaken: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
  },
  timeSpent: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastActiveDate: null,
}

// Core Storage Methods
export const StorageService = {
  getItem<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.error(`Error reading ${key} from LocalStorage`, error)
      return defaultValue
    }
  },

  setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Error saving ${key} to LocalStorage`, error)
    }
  },

  clear(): void {
    Object.values(KEYS).forEach((key) => localStorage.removeItem(key))
  },

  // Specific Getters/Setters
  getProgress(): UserProgress {
    return this.getItem<UserProgress>(KEYS.PROGRESS, defaultProgress)
  },

  saveProgress(progress: UserProgress): void {
    this.setItem(KEYS.PROGRESS, progress)
  },

  getBookmarks(): BookmarkData {
    return this.getItem<BookmarkData>(KEYS.BOOKMARKS, defaultBookmarks)
  },

  saveBookmarks(bookmarks: BookmarkData): void {
    this.setItem(KEYS.BOOKMARKS, bookmarks)
  },

  getSettings(): UserSettings {
    return this.getItem<UserSettings>(KEYS.SETTINGS, defaultSettings)
  },

  saveSettings(settings: UserSettings): void {
    this.setItem(KEYS.SETTINGS, settings)
  },

  getAnalytics(): UserAnalytics {
    return this.getItem<UserAnalytics>(KEYS.ANALYTICS, defaultAnalytics)
  },

  saveAnalytics(analytics: UserAnalytics): void {
    this.setItem(KEYS.ANALYTICS, analytics)
  },

  recordActivity(): void {
    const analytics = this.getAnalytics()
    const today = new Date().toISOString().split('T')[0]
    
    // Update activity history
    analytics.activityHistory[today] = (analytics.activityHistory[today] || 0) + 1
    
    // Update streak
    if (analytics.lastActiveDate) {
      const lastDate = new Date(analytics.lastActiveDate)
      const currentDate = new Date(today)
      const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) {
        analytics.currentStreak += 1
      } else if (diffDays > 1) {
        analytics.currentStreak = 1
      }
      // If diffDays === 0, it's the same day, so streak remains the same
    } else {
      analytics.currentStreak = 1
    }
    
    analytics.bestStreak = Math.max(analytics.bestStreak, analytics.currentStreak)
    analytics.lastActiveDate = today
    
    this.saveAnalytics(analytics)
  },
  
  recordQuizAttempt(correct: number, incorrect: number): void {
    const analytics = this.getAnalytics()
    analytics.quizStats.totalTaken += 1
    analytics.quizStats.correctAnswers += correct
    analytics.quizStats.incorrectAnswers += incorrect
    this.saveAnalytics(analytics)
    this.recordActivity()
  },

  exportData(): string {
    const data: Record<string, any> = {}
    Object.values(KEYS).forEach((key) => {
      const item = localStorage.getItem(key)
      if (item) {
        try {
          data[key] = JSON.parse(item)
        } catch (e) {
          // ignore corrupted data
        }
      }
    })
    return JSON.stringify(data)
  },

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData)
      if (typeof data !== 'object' || data === null) return false
      
      // Verify this is an MPSC Master export by checking for our keys
      let isValid = false
      Object.keys(data).forEach((key) => {
        if (Object.values(KEYS).includes(key)) {
          localStorage.setItem(key, JSON.stringify(data[key]))
          isValid = true
        }
      })
      
      return isValid
    } catch (e) {
      console.error("Error importing data", e)
      return false
    }
  },
  
  // Future proofing: Expose async versions to easily migrate to IndexedDB later
  async getProgressAsync(): Promise<UserProgress> {
    return this.getProgress()
  },
  async saveProgressAsync(progress: UserProgress): Promise<void> {
    this.saveProgress(progress)
  }
}
