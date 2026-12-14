import { HashRouter, Routes, Route } from 'react-router-dom'
import { ProgressProvider } from './hooks/useProgress'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Subject from './pages/Subject'
import Lesson from './pages/Lesson'
import Quiz from './pages/Quiz'
import Rewards from './pages/Rewards'
import Track from './pages/Track'
import Profile from './pages/Profile'
import DailyChallenge from './pages/DailyChallenge'
import AIStudio from './pages/AIStudio'
import Games from './pages/Games'

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <div className="h-full flex flex-col">
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/subject/:subjectId" element={<Subject />} />
              <Route path="/lesson/:subjectId/:lessonId" element={<Lesson />} />
              <Route path="/quiz/:subjectId/:lessonId" element={<Quiz />} />
              <Route path="/daily" element={<DailyChallenge />} />
              <Route path="/smart" element={<AIStudio />} />
              <Route path="/games" element={<Games />} />
              <Route path="/rewards" element={<Rewards />} />
              <Route path="/track" element={<Track />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </div>
          <BottomNav />
        </div>
      </HashRouter>
    </ProgressProvider>
  )
}
