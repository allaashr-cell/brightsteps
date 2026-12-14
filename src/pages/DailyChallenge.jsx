import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Star } from 'lucide-react'
import { useProgress } from '../hooks/useProgress'
import { playTone } from '../speech'
import { DailyQuiz, TrueFalse, OddOneOut, NextInSequence, SpeedMath } from '../components/challenge/activities'

const ACTIVITIES = [
  { id: 'daily', emoji: '🎯', name: 'Daily Quiz', ar: 'اختبار اليوم', desc: 'Mixed questions', grad: 'conic-gradient(from 0deg,#ff6b9d,#feca57,#48dbfb,#1dd1a1,#ff6b9d)', Comp: DailyQuiz },
  { id: 'tf', emoji: '✅', name: 'True or False', ar: 'صح أم خطأ', desc: 'Is it right?', grad: 'linear-gradient(135deg,#7c5cff,#a78bfa)', Comp: TrueFalse },
  { id: 'odd', emoji: '🔍', name: 'Odd One Out', ar: 'ما لا ينتمي', desc: 'Spot the different one', grad: 'linear-gradient(135deg,#ff7a59,#ffb088)', Comp: OddOneOut },
  { id: 'seq', emoji: '🧮', name: 'What Comes Next?', ar: 'العدد التالي', desc: 'Finish the pattern', grad: 'linear-gradient(135deg,#2fb8c6,#67e0e8)', Comp: NextInSequence },
  { id: 'speed', emoji: '⚡', name: 'Speed Math', ar: 'الرياضيات السريعة', desc: 'Beat the clock!', grad: 'linear-gradient(135deg,#f5a623,#fbcf6b)', Comp: SpeedMath },
]

export default function DailyChallenge() {
  const nav = useNavigate()
  const { data } = useProgress()
  const [active, setActive] = useState(null)
  const today = new Date().toISOString().slice(0, 10)

  if (active) {
    const A = ACTIVITIES.find((a) => a.id === active)
    const Comp = A.Comp
    return <Comp onExit={() => setActive(null)} />
  }

  return (
    <div className="h-full overflow-y-auto" style={{ background: 'linear-gradient(180deg,#fff6ec,#f3f8fd)' }}>
      <div className="pt-[env(safe-area-inset-top)]">
        <div className="px-4 pt-3 flex items-center gap-3">
          <button onClick={() => nav('/')} className="w-10 h-10 rounded-full bg-white soft-shadow flex items-center justify-center text-slate-500 active:scale-90 transition">
            <ArrowLeft size={22} />
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-slate-700">Challenge Zone</h1>
            <p className="font-ar text-xs text-slate-400 -mt-0.5">منطقة التحدّي</p>
          </div>
          <div className="ml-auto inline-flex items-center gap-1 bg-amber-100 text-amber-600 rounded-full px-3 py-1.5 font-extrabold text-sm">
            <Star size={15} fill="#f59e0b" strokeWidth={0} /> {data.points}
          </div>
        </div>
      </div>

      <p className="text-center text-slate-500 font-semibold text-sm mt-3 px-6">Pick a game and earn stars! 🌟</p>

      <div className="px-4 mt-4 space-y-3 pb-[calc(env(safe-area-inset-bottom,0px)+6rem)]">
        {ACTIVITIES.map((a, i) => (
          <button
            key={a.id}
            onClick={() => { playTone('good'); setActive(a.id) }}
            className="anim-float w-full rounded-[26px] p-1.5 bg-white card-shadow active:scale-[0.97] transition block"
            style={{ animationDelay: `${i * 0.07}s` }}
          >
            <div className="rounded-[20px] p-4 flex items-center gap-4 relative overflow-hidden" style={{ background: a.grad }}>
              <div className="bg-white/90 rounded-2xl w-16 h-16 flex items-center justify-center text-4xl shrink-0 anim-bob" style={{ animationDelay: `${i * 0.2}s` }}>
                {a.emoji}
              </div>
              <div className="text-left flex-1">
                <div className="text-white font-extrabold text-lg drop-shadow leading-tight">{a.name}</div>
                <div className="font-ar text-white/90 text-sm">{a.ar}</div>
                <div className="text-white/85 text-xs font-semibold mt-0.5">{a.desc}</div>
              </div>
              {a.id === 'daily' && data.lastDaily === today && (
                <span className="absolute top-2 right-2 bg-white/90 text-green-600 rounded-full px-2 py-0.5 text-[10px] font-extrabold">DONE ✓</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
