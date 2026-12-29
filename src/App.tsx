import { RouterProvider } from "react-router-dom"
import { router } from "@/router"
import { ThemeProvider } from "@/contexts/ThemeProvider"
import { Toaster } from "@/components/ui/toaster"
import { useEffect } from "react"
import { NotificationService } from "@/services/notifications"

function App() {
  useEffect(() => {
    // Attempt to initialize native notifications on app startup
    NotificationService.initialize();
  }, [])

  return (
    <ThemeProvider defaultTheme="system" storageKey="mpsc-theme">
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  )
}

export default App
