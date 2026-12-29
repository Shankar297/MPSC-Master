import { createBrowserRouter } from "react-router-dom"
import { MainLayout } from "@/layouts/MainLayout"
import Dashboard from "@/pages/Dashboard"
import Subjects from "@/pages/Subjects"
import SubjectDetail from "@/pages/Subject"
import TopicDetail from "@/pages/Topic"
import LessonViewer from "@/pages/Lesson"
import PYQBrowser from "@/pages/PYQBrowser"
import QuizEngine from "@/pages/Quiz"
import RevisionHub from "@/pages/Revision"
import FlashcardsEngine from "@/pages/Flashcards"
import Settings from "@/pages/Settings"
import OfficialHub from "@/pages/OfficialHub"
import Bookmarks from "@/pages/Bookmarks"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: "subjects",
        element: <Subjects />,
      },
      {
        path: "subjects/:subjectId",
        element: <SubjectDetail />,
      },
      {
        path: "topic/:topicId",
        element: <TopicDetail />,
      },
      {
        path: "lesson/:lessonId",
        element: <LessonViewer />,
      },
      {
        path: "pyqs",
        element: <PYQBrowser />,
      },
      {
        path: "quiz",
        element: <QuizEngine />,
      },
      {
        path: "revision",
        element: <RevisionHub />,
      },
      {
        path: "flashcards",
        element: <FlashcardsEngine />,
      },
      {
        path: "bookmarks",
        element: <Bookmarks />,
      },
      {
        path: "official-hub",
        element: <OfficialHub />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
      {
        path: "search",
        element: <div className="p-8">Search (Coming Soon)</div>,
      }
    ],
  },
])
