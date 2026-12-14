import { useNavigate } from 'react-router-dom'
import { Trophy, Star, Sparkles } from 'lucide-react'
import { SUBJECTS, LESSONS } from '../data/curriculum'
import { useProgress } from '../hooks/useProgress'

function Sun() {
  return (
    <div className="relative flex justify-center pt-2">
      <div className="anim-bob text-[84px] leading-none drop-shadow-[0_8px_16px_rgba(247,170,40,0.45)]">☀️</div>
      <span className="absolute left-6 top-6 text-2xl anim-sparkle">🎵</span>
      <span className="absolute right-8 top-3 text-2xl anim-sparkle" style={{ animationDelay: '.4s' }}>🎵</span>
      <span className="absolute right-2 top-16 text-xl anim-sparkle" style={{ animationDelay: '.8s' }}>⭐</span>
      <span className="absolute left-2 top-14 text-xl anim-sparkle" style={{ animationDelay: '.6s' }}>⭐</span>
    </div>
  )
}

export default function Home() {
  const nav = useNavigate()
  const { data, subjectCompleted, overallPercent, totalStars } = useProgress()
  const pct = overallPercent()
  const stars = totalStars()

  return (
    <div className="min-h-full px-4 pt-[env(safe-area-inset-top)] pb-28 max-w-md mx-auto">
      <div className="pt-3">
        <Sun />
      </div>

      <div className="flex items-center justify-between mt-1 mb-3 px-1">
        <div>
          <p className="text-sm text-slate-500 font-semibold">Hello{data.name ? `, ${data.name}` : ''}! 👋</p>
          <h1 className="text-xl font-bold text-slate-700 leading-tight">Grade 1 Learning Hub</h1>
        </div>
        <button
          onClick={() => nav('/profile')}
          className="w-12 h-12 rounded-2xl bg-white soft-shadow flex items-center justify-center text-2xl active:scale-95 transition"
        >
          {data.avatar}
        </button>
      </div>

      {/* Subject cards */}
      <div className="grid grid-cols-2 gap-3.5">
        {SUBJECTS.map((s, i) => {
          const done = subjectCompleted(s.id)
          const total = LESSONS[s.id]?.length || 0
          return (
            <button
              key={s.id}
              onClick={() => nav(`/subject/${s.id}`)}
              className="anim-pop relative text-left rounded-[26px] p-4 h-40 flex flex-col justify-between active:scale-[0.97] transition card-shadow overflow-hidden"
              style={{
                background: `linear-gradient(150deg, ${s.color2} 0%, ${s.color} 100%)`,
                animationDelay: `${i * 0.08}s`,
              }}
            >
              <div className="absolute -right-3 -bottom-3 text-[88px] opacity-25 leading-none select-none">{s.emoji}</div>
              <div className="relative">
                <div className="text-white text-4xl font-extrabold tracking-tight drop-shadow-sm" style={{ fontFamily: (s.id === 'arabic' || s.id === 'islam') ? 'Cairo, sans-serif' : 'inherit' }}>
                  {s.abbr}
                </div>
              </div>
              <div className="relative">
                <div className="text-white font-bold text-[15px] leading-tight">{s.name}</div>
                <div className="font-ar text-white/90 text-xs">{s.nameAr}</div>
                <div className="mt-1.5 inline-flex items-center gap-1 bg-white/25 rounded-full px-2 py-0.5 text-white text-[11px] font-bold">
                  <Star size={11} fill="#fff" strokeWidth={0} /> {done}/{total} lessons
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Daily challenge + rewards */}
      <div className="grid grid-cols-5 gap-3 mt-5 items-center">
        <button
          onClick={() => nav('/daily')}
          className="col-span-3 anim-float relative rounded-[28px] bg-white p-1.5 active:scale-95 transition card-shadow"
          style={{ animationDelay: '.3s' }}
        >
          <div className="rounded-[24px] p-4 flex items-center gap-3" style={{ background: 'conic-gradient(from 0deg, #ff6b9d, #feca57, #48dbfb, #1dd1a1, #ff6b9d)' }}>
            <div className="bg-white rounded-2xl w-14 h-14 flex items-center justify-center text-3xl shrink-0 anim-wiggle">🎯</div>
            <div className="text-left">
              <div className="text-white font-extrabold text-sm drop-shadow">DAILY</div>
              <div className="text-white font-extrabold text-sm drop-shadow leading-tight">CHALLENGE</div>
              <div className="font-ar text-white/95 text-[11px]">التحدي اليومي</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => nav('/rewards')}
          className="col-span-2 anim-float rounded-[24px] bg-white p-3 flex flex-col items-center gap-1 active:scale-95 transition card-shadow"
          style={{ animationDelay: '.4s' }}
        >
          <Trophy size={30} className="text-amber-400 anim-bob" fill="#fbbf24" />
          <div className="text-[11px] font-extrabold text-slate-600 text-center leading-tight">EARN REWARDS!</div>
          <div className="font-ar text-[10px] text-slate-400">المكافآت</div>
        </button>
      </div>

      {/* Fun Games */}
      <button
        onClick={() => nav('/games')}
        className="mt-5 w-full rounded-[24px] p-3.5 flex items-center gap-3 active:scale-[0.98] transition card-shadow anim-float"
        style={{ background: 'linear-gradient(120deg,#ec4899,#f97316)', animationDelay: '.43s' }}
      >
        <div className="w-12 h-12 rounded-2xl bg-white/25 flex items-center justify-center text-3xl shrink-0 anim-wiggle">🎮</div>
        <div className="text-left flex-1">
          <div className="font-extrabold text-white text-[15px] leading-tight">Fun Games 🎈</div>
          <div className="text-[11px] text-white/90 font-semibold">Play, learn & earn stars</div>
          <div className="font-ar text-[10px] text-white/80">ألعاب تعليمية ممتعة</div>
        </div>
      </button>

      {/* Smart Tutor */}
      <button
        onClick={() => nav('/smart')}
        className="mt-5 w-full rounded-[24px] p-[3px] active:scale-[0.98] transition card-shadow anim-float"
        style={{ background: 'conic-gradient(from 0deg,#a855f7,#ec4899,#f59e0b,#a855f7)', animationDelay: '.45s' }}
      >
        <div className="bg-white rounded-[21px] p-3.5 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shrink-0 anim-wiggle">
            <Sparkles size={24} />
          </div>
          <div className="text-left flex-1">
            <div className="font-extrabold text-slate-700 text-[15px] leading-tight">Smart Tutor ✨</div>
            <div className="text-[11px] text-slate-400 font-semibold">Upload a lesson → get explanation + quiz</div>
            <div className="font-ar text-[10px] text-slate-400">ارفع درسًا واحصل على شرح واختبار</div>
          </div>
        </div>
      </button>

      {/* Progress */}
      <div className="mt-5 bg-white rounded-[24px] p-4 soft-shadow anim-float" style={{ animationDelay: '.5s' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold tracking-wide text-slate-500">YOUR PROGRESS</span>
          <span className="text-sm font-extrabold text-orange-500">{pct}%</span>
        </div>
        <div className="h-3.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.max(pct, 4)}%`, background: 'linear-gradient(90deg,#feca57,#f2922e)' }}
          />
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star
                key={i}
                size={22}
                strokeWidth={0}
                fill={i < Math.min(5, Math.ceil(pct / 20)) ? '#fbbf24' : '#e2e8f0'}
                className={i < Math.ceil(pct / 20) ? 'anim-bob' : ''}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5 bg-amber-50 rounded-full px-3 py-1">
            <span className="text-lg">🌟</span>
            <span className="font-extrabold text-amber-600 text-sm">{stars} stars</span>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400 mt-5 font-semibold">Pakistan Curriculum 2026 · Ages 5–7</p>
    </div>
  )
}
