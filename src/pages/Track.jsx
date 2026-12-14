import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Star } from 'lucide-react'
import { SUBJECTS, LESSONS } from '../data/curriculum'
import { useProgress } from '../hooks/useProgress'

export default function Track() {
  const nav = useNavigate()
  const { data, subjectCompleted, overallPercent } = useProgress()
  const pct = overallPercent()

  return (
    <div className="min-h-full pb-28">
      <div className="pt-[env(safe-area-inset-top)] px-4 pb-7 rounded-b-[34px] relative overflow-hidden bg-gradient-to-br from-emerald-400 to-green-600">
        <span className="absolute right-4 top-8 text-6xl opacity-25">📈</span>
        <div className="pt-3 flex items-center gap-2">
          <button onClick={() => nav('/')} className="w-10 h-10 rounded-full bg-white/25 flex items-center justify-center text-white active:scale-90 transition">
            <ChevronLeft size={24} />
          </button>
        </div>
        <h1 className="text-white text-3xl font-extrabold mt-3">My Progress</h1>
        <p className="font-ar text-white/90">متابعة التقدم</p>
      </div>

      <div className="px-4 max-w-md mx-auto">
        {/* overall ring */}
        <div className="-mt-4 bg-white rounded-[24px] p-5 card-shadow flex items-center gap-5">
          <div className="relative w-24 h-24 shrink-0">
            <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#eef2f6" strokeWidth="12" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="#2FB85C" strokeWidth="12" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`} strokeDashoffset={`${2 * Math.PI * 42 * (1 - pct / 100)}`}
                style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-slate-700">{pct}%</span>
              <span className="text-[10px] text-slate-400 font-bold">DONE</span>
            </div>
          </div>
          <div>
            <div className="font-extrabold text-slate-700 text-lg">Overall Mastery</div>
            <p className="text-sm text-slate-400">Keep going, superstar! 🌟</p>
            <div className="flex gap-3 mt-2">
              <span className="text-xs font-bold text-amber-500">💎 {data.points} pts</span>
              <span className="text-xs font-bold text-emerald-500">📚 {Object.values(data.lessons).filter(l=>l.stars>0).length} lessons</span>
            </div>
          </div>
        </div>

        {/* per subject */}
        <h2 className="font-extrabold text-slate-600 mt-6 mb-3">By Subject</h2>
        <div className="space-y-3">
          {SUBJECTS.map((s) => {
            const done = subjectCompleted(s.id)
            const total = LESSONS[s.id].length
            const p = Math.round((done / total) * 100)
            return (
              <button key={s.id} onClick={() => nav(`/subject/${s.id}`)} className="w-full bg-white rounded-2xl p-3.5 soft-shadow flex items-center gap-3 active:scale-[0.98] transition text-left">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0" style={{ background: `${s.color}22` }}>{s.emoji}</div>
                <div className="flex-1">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-slate-700 text-sm">{s.name}</span>
                    <span className="text-xs font-bold" style={{ color: s.color }}>{done}/{total}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden mt-1.5">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(p, 3)}%`, background: s.color }} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* lesson stars detail */}
        <h2 className="font-extrabold text-slate-600 mt-7 mb-3">Lesson Stars</h2>
        <div className="bg-white rounded-2xl p-4 soft-shadow space-y-2.5">
          {SUBJECTS.flatMap((s) => LESSONS[s.id].map((l) => ({ ...l, sc: s.color }))).map((l) => {
            const stars = data.lessons[l.id]?.stars || 0
            return (
              <div key={l.id} className="flex items-center justify-between">
                <span className="text-sm text-slate-500 flex items-center gap-2 truncate">{l.emoji} <span className="truncate">{l.title}</span></span>
                <div className="flex shrink-0">
                  {[0,1,2].map((i) => <Star key={i} size={14} strokeWidth={0} fill={i < stars ? '#fbbf24' : '#e8edf2'} />)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
