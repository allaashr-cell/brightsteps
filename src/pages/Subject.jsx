import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Star, BookOpen, HelpCircle, Award, Lock, Check } from 'lucide-react'
import { getSubject, getLessons } from '../data/curriculum'
import { useProgress } from '../hooks/useProgress'

export default function Subject() {
  const { subjectId } = useParams()
  const nav = useNavigate()
  const { data } = useProgress()
  const subject = getSubject(subjectId)
  const lessons = getLessons(subjectId)

  if (!subject) {
    return <div className="p-8 text-center text-slate-500">Subject not found.</div>
  }

  const hasCert = data.certificates.includes(subjectId)

  return (
    <div className="min-h-full pb-28">
      {/* Header */}
      <div
        className="pt-[env(safe-area-inset-top)] px-4 pb-8 rounded-b-[34px] relative overflow-hidden"
        style={{ background: `linear-gradient(150deg, ${subject.color2}, ${subject.color})` }}
      >
        <div className="absolute -right-4 -bottom-6 text-[140px] opacity-20 leading-none">{subject.emoji}</div>
        <div className="pt-3 flex items-center gap-2 relative">
          <button onClick={() => nav('/')} className="w-10 h-10 rounded-full bg-white/25 flex items-center justify-center text-white active:scale-90 transition">
            <ChevronLeft size={24} />
          </button>
        </div>
        <div className="relative mt-3">
          <h1 className="text-white text-3xl font-extrabold drop-shadow-sm">{subject.name}</h1>
          <p className="font-ar text-white/90 text-lg">{subject.nameAr}</p>
          <p className="text-white/80 text-sm mt-1 font-medium">{subject.desc}</p>
        </div>
      </div>

      {hasCert && (
        <div className="mx-4 -mt-5 relative bg-gradient-to-r from-amber-400 to-orange-400 rounded-2xl p-3 flex items-center gap-3 card-shadow anim-pop">
          <Award className="text-white" size={28} />
          <div className="text-white">
            <div className="font-extrabold text-sm">Certificate Earned! 🎉</div>
            <div className="text-xs text-white/90">You finished every {subject.name} lesson</div>
          </div>
        </div>
      )}

      <div className="px-4 mt-6 space-y-3 max-w-md mx-auto">
        {lessons.map((lesson, i) => {
          const stars = data.lessons[lesson.id]?.stars || 0
          const quizPct = data.quizzes[lesson.id]
          const started = stars > 0
          return (
            <div
              key={lesson.id}
              className="anim-float bg-white rounded-[22px] p-3.5 soft-shadow flex items-center gap-3"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 relative"
                style={{ background: `${subject.color}22` }}
              >
                {lesson.emoji}
                {started && (
                  <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <Check size={14} className="text-white" strokeWidth={3} />
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-700 text-[15px] leading-tight truncate">{lesson.title}</div>
                <div className="font-ar text-xs text-slate-400 truncate">{lesson.titleAr}</div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex">
                    {[0, 1, 2].map((s) => (
                      <Star key={s} size={14} strokeWidth={0} fill={s < stars ? '#fbbf24' : '#e2e8f0'} />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400 font-semibold">{lesson.cards.length} cards</span>
                  {quizPct != null && (
                    <span className="text-[11px] font-bold text-green-500">Quiz {quizPct}%</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => nav(`/lesson/${subjectId}/${lesson.id}`)}
                  className="px-3 py-1.5 rounded-xl text-white text-xs font-bold flex items-center gap-1 active:scale-95 transition"
                  style={{ background: subject.color }}
                >
                  <BookOpen size={13} /> Learn
                </button>
                <button
                  onClick={() => nav(`/quiz/${subjectId}/${lesson.id}`)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 active:scale-95 transition border-2"
                  style={{ color: subject.color, borderColor: `${subject.color}55` }}
                >
                  <HelpCircle size={13} /> Quiz
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
