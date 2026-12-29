import { useEffect, useState } from "react"
import { DataFetcher } from "@/services/dataFetcher"
import type { Flashcard } from "@/types"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { Layers, RotateCw, ThumbsDown, ThumbsUp, Brain } from "lucide-react"

export default function FlashcardsEngine() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    async function loadCards() {
      try {
        const data = await DataFetcher.fetchFlashcards()
        // Randomize
        setFlashcards([...data].sort(() => 0.5 - Math.random()))
      } catch (error) {
        console.error("Failed to load flashcards", error)
      } finally {
        setLoading(false)
      }
    }
    loadCards()
  }, [])

  const handleFlip = () => setIsFlipped(!isFlipped)

  const handleNext = (rating: 'hard' | 'good' | 'easy') => {
    // In a real app, 'rating' modifies the SRS (Spaced Repetition System) interval in local storage.
    console.log("Rated:", rating)
    setIsFlipped(false)
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(i => i + 1)
    } else {
      setCompleted(true)
    }
  }

  const handleRestart = () => {
    setFlashcards([...flashcards].sort(() => 0.5 - Math.random()))
    setCurrentIndex(0)
    setIsFlipped(false)
    setCompleted(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="space-y-4 w-full max-w-md p-4">
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (flashcards.length === 0) return <div className="p-8 text-center text-muted-foreground">No flashcards available.</div>

  if (completed) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4 animate-in zoom-in-95">
        <div className="bg-primary/10 p-6 rounded-full mb-6 text-primary">
          <Layers className="h-16 w-16" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Deck Completed!</h1>
        <p className="text-muted-foreground mb-8">You have reviewed all due cards.</p>
        <Button onClick={handleRestart} size="lg">Review Again</Button>
      </div>
    )
  }

  const currentCard = flashcards[currentIndex]
  const progress = ((currentIndex) / flashcards.length) * 100

  return (
    <div className="max-w-xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
        <span>Card {currentIndex + 1} of {flashcards.length}</span>
        <span className="capitalize px-2 py-1 bg-secondary rounded flex items-center gap-1">
          <Brain className="h-3 w-3"/> {currentCard.difficulty}
        </span>
      </div>
      <Progress value={progress} className="h-2 mb-8" />

      {/* The Card Container */}
      <div 
        className="relative h-80 w-full perspective-1000 cursor-pointer group"
        onClick={handleFlip}
      >
        <div className={`w-full h-full duration-500 preserve-3d relative ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front of Card */}
          <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-8 bg-card border-2 shadow-sm rounded-3xl hover:border-primary/50 transition-colors">
            <h2 className="text-2xl md:text-3xl font-semibold text-center leading-relaxed">
              {currentCard.front}
            </h2>
            <div className="absolute bottom-6 flex items-center gap-2 text-muted-foreground text-sm opacity-50 group-hover:opacity-100 transition-opacity">
              <RotateCw className="h-4 w-4" /> Tap to flip
            </div>
          </div>

          {/* Back of Card */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 flex flex-col items-center justify-center p-8 bg-primary text-primary-foreground border-2 border-primary shadow-lg rounded-3xl">
            <h2 className="text-xl md:text-2xl font-medium text-center leading-relaxed">
              {currentCard.back}
            </h2>
          </div>

        </div>
      </div>

      {/* Action Buttons (Only visible when flipped) */}
      <div className={`flex gap-4 justify-center mt-8 transition-all duration-300 ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <Button 
          variant="destructive" 
          size="lg"
          className="flex-1 max-w-32"
          onClick={(e) => { e.stopPropagation(); handleNext('hard') }}
        >
          <ThumbsDown className="h-4 w-4 mr-2" /> Hard
        </Button>
        <Button 
          variant="secondary" 
          size="lg"
          className="flex-1 max-w-32"
          onClick={(e) => { e.stopPropagation(); handleNext('good') }}
        >
          Good
        </Button>
        <Button 
          variant="default" 
          size="lg"
          className="flex-1 max-w-32 bg-green-600 hover:bg-green-700 text-white"
          onClick={(e) => { e.stopPropagation(); handleNext('easy') }}
        >
          <ThumbsUp className="h-4 w-4 mr-2" /> Easy
        </Button>
      </div>

    </div>
  )
}
