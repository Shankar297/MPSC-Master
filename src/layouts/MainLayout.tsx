import { Outlet } from "react-router-dom"
import { Sidebar } from "@/components/navigation/Sidebar"
import { Header } from "@/components/navigation/Header"
import { BottomNav } from "@/components/navigation/BottomNav"

export function MainLayout() {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  )
}
