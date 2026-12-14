import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useProgress } from '../hooks/useProgress'
import { playTone } from '../speech'
import MemoryMatch from '../components/games/MemoryMatch'
import BalloonMath from '../components/games/BalloonMath'
import LetterHunt from '../components/games/LetterHunt'
import CountIt from '../components/games/CountIt'
import ShapeMatch from '../components/games/ShapeMatch'
import SoundMatch from '../components/games/SoundMatch'

const GAMES = [
  { id: 'memory', name: 'Memory Match', nameAr: 'مطابقة الذاكرة', emoji: '🃏', color: '#3b82f6', color2: '#60a5fa', desc: 'Find the pairs' },
  { id: 'balloon', name: 'Balloon Math', nameAr: 'بالونات الحساب', emoji: '🎈', color: '#ec4899', color2: '#f472b6', desc: 'Pop the answer' },
  { id: 'letters', name: 'Letter Hunt', nameAr: 'صيد الحروف', emoji: '🦔', color: '#8b5cf6', color2: '#a78bfa', desc: 'Catch the letter' },
  { id: 'count', name: 'Count It!', nameAr: 'العدّ', emoji: '🔢', color: '#f59e0b', color2: '#fbbf24', desc: 'Count & tap' },
  { id: 'shape', name: 'Shape Match', nameAr: 'تطابق الأشكال', emoji: '🔷', color: '#06b6d4', color2: '#22d3ee', desc: 'Match the shapes' },
  { id: 'sounds', name: 'Animal Sounds', nameAr: 'أصوات الحيوانات', emoji: '🐮', color: '#10b981', color2: '#34d399', desc: 'Hear & match' },
]

export default function Games() {
  const { addPoints } = useProgress()
  const [active, setActive] = useState(null)
  const [toast, setToast] = useState(null)

  const handleWin = (pts) => {
    addPoints(pts)
    playTone('good')
    setToast(`+${pts} points! 🌟`)
    setTimeout(() => setToast(null), 2200)
  }

  const game = GAMES.find((g) => g.id === active)

  return (
    <div className="min-h-full px-4 pt-[env(safe-area-inset-top)] pb-28 max-w-md mx-auto">
      {toast && (
        <div className="fixed top-[calc(env(safe-area-inset-top)+12px)] left-1/2 -translate-x-1/2 z-40 anim-pop bg-gradient-to-r from-amber-400 to-orange-500 text-white font-extrabold px-5 py-2.5 rounded-full card-shadow">
          {toast}
        </div>
      )}

      {!active ? (
        <>
          <div className="pt-5 text-center">
            <div className="text-5xl anim-bob">🎮</div>
            <h1 className="text-2xl font-extrabold text-slate-700 mt-1">Fun Games</h1>
            <p className="font-ar text-slate-400 text-sm">ألعاب تعليمية ممتعة</p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 mt-5">
            {GAMES.map((g, i) => (
              <button
                key={g.id}
                onClick={() => { playTone('good'); setActive(g.id) }}
                className="anim-pop relative text-left rounded-[26px] p-4 h-36 flex flex-col justify-between active:scale-[0.97] transition card-shadow overflow-hidden"
                style={{ background: `linear-gradient(150deg, ${g.color2}, ${g.color})`, animationDelay: `${i * 0.08}s` }}
              >
                <div className="absolute -right-2 -bottom-3 text-[80px] opacity-25 leading-none">{g.emoji}</div>
                <div className="relative text-4xl">{g.emoji}</div>
                <div className="relative">
                  <div className="text-white font-extrabold text-[15px] leading-tight">{g.name}</div>
                  <div className="font-ar text-white/90 text-xs">{g.nameAr}</div>
                  <div className="mt-1 inline-block bg-white/25 rounded-full px-2 py-0.5 text-white text-[10px] font-bold">{g.desc}</div>
                </div>
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-slate-400 mt-6 font-semibold">Play, learn & earn stars! 🌟</p>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 pt-3 mb-4">
            <button
              onClick={() => setActive(null)}
              className="w-11 h-11 rounded-2xl bg-white soft-shadow flex items-center justify-center active:scale-95"
              style={{ color: game.color }}
            >
              <ArrowLeft size={22} strokeWidth={2.6} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-slate-700 leading-tight">{game.name}</h1>
              <p className="font-ar text-slate-400 text-xs">{game.nameAr}</p>
            </div>
          </div>

          <div className="mt-2">
            {active === 'memory' && <MemoryMatch onWin={handleWin} />}
            {active === 'balloon' && <BalloonMath onWin={handleWin} />}
            {active === 'letters' && <LetterHunt onWin={handleWin} />}
            {active === 'count' && <CountIt onWin={handleWin} />}
            {active === 'shape' && <ShapeMatch onWin={handleWin} />}
            {active === 'sounds' && <SoundMatch onWin={handleWin} />}
          </div>
        </>
      )}
    </div>
  )
}
