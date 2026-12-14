import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Award, Lock } from 'lucide-react'
import { SUBJECTS, LESSONS } from '../data/curriculum'
import { useProgress } from '../hooks/useProgress'

export default function Rewards() {
  const nav = useNavigate()
  const { data, totalStars, subjectCompleted } = useProgress()
  const stars = totalStars()
  const lessonsDone = Object.values(data.lessons).filter((l) => (l.stars || 0) > 0).length
  const quizzesDone = Object.keys(data.quizzes).length
  const perfect = Object.values(data.quizzes).filter((p) => p >= 90).length

  const badges = [
    { id: 'first', emoji: '🌱', name: 'First Steps', ar: 'البداية', got: lessonsDone >= 1, hint: 'Finish 1 lesson' },
    { id: 'star10', emoji: '⭐', name: 'Star Collector', ar: 'جامع النجوم', got: stars >= 10, hint: 'Earn 10 stars' },
    { id: 'quiz5', emoji: '🧠', name: 'Quiz Whiz', ar: 'بطل الاختبارات', got: quizzesDone >= 5, hint: 'Do 5 quizzes' },
    { id: 'perfect', emoji: '💯', name: 'Perfect Score', ar: 'علامة كاملة', got: perfect >= 1, hint: 'Get 90%+ in a quiz' },
    { id: 'daily', emoji: '🎯', name: 'Daily Hero', ar: 'بطل اليوم', got: !!data.lastDaily, hint: 'Do a daily challenge' },
    { id: 'points', emoji: '💎', name: 'Point Master', ar: 'سيد النقاط', got: data.points >= 200, hint: 'Reach 200 points' },
    { id: 'half', emoji: '🚀', name: 'Halfway There', ar: 'منتصف الطريق', got: lessonsDone >= 10, hint: 'Finish 10 lessons' },
    { id: 'champ', emoji: '👑', name: 'Champion', ar: 'البطل', got: data.certificates.length >= 2, hint: 'Earn 2 certificates' },
  ]
  const earned = badges.filter((b) => b.got).length

  return (
    <div className="min-h-full pb-28">
      <div className="pt-[env(safe-area-inset-top)] px-4 pb-7 rounded-b-[34px] relative overflow-hidden bg-gradient-to-br from-amber-400 to-orange-500">
        <span className="absolute right-4 top-8 text-6xl opacity-25">🏆</span>
        <div className="pt-3 flex items-center gap-2">
          <button onClick={() => nav('/')} className="w-10 h-10 rounded-full bg-white/25 flex items-center justify-center text-white active:scale-90 transition">
            <ChevronLeft size={24} />
          </button>
        </div>
        <h1 className="text-white text-3xl font-extrabold mt-3">My Rewards</h1>
        <p className="font-ar text-white/90">المكافآت والإنجازات</p>
        <div className="flex gap-3 mt-4">
          <div className="bg-white/25 rounded-2xl px-4 py-2 text-white">
            <div className="text-2xl font-extrabold">{data.points}</div>
            <div className="text-xs">💎 Points</div>
          </div>
          <div className="bg-white/25 rounded-2xl px-4 py-2 text-white">
            <div className="text-2xl font-extrabold">{stars}</div>
            <div className="text-xs">⭐ Stars</div>
          </div>
          <div className="bg-white/25 rounded-2xl px-4 py-2 text-white">
            <div className="text-2xl font-extrabold">{earned}/{badges.length}</div>
            <div className="text-xs">🏅 Badges</div>
          </div>
        </div>
      </div>

      <div className="px-4 max-w-md mx-auto">
        <h2 className="font-extrabold text-slate-600 mt-6 mb-3">🏅 Achievement Badges</h2>
        <div className="grid grid-cols-2 gap-3">
          {badges.map((b, i) => (
            <div key={b.id}
              className={`anim-float rounded-2xl p-4 flex flex-col items-center text-center soft-shadow ${b.got ? 'bg-white' : 'bg-slate-100/70'}`}
              style={{ animationDelay: `${i * 0.05}s` }}>
              <div className={`text-4xl ${b.got ? 'anim-bob' : 'grayscale opacity-40'}`}>{b.emoji}</div>
              <div className={`font-bold text-sm mt-1 ${b.got ? 'text-slate-700' : 'text-slate-400'}`}>{b.name}</div>
              <div className="font-ar text-[11px] text-slate-400">{b.ar}</div>
              {b.got ? (
                <span className="mt-1.5 text-[10px] font-extrabold text-green-500 bg-green-50 rounded-full px-2 py-0.5">UNLOCKED ✓</span>
              ) : (
                <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400"><Lock size={10} /> {b.hint}</span>
              )}
            </div>
          ))}
        </div>

        <h2 className="font-extrabold text-slate-600 mt-7 mb-3">📜 Certificates</h2>
        <div className="space-y-3">
          {SUBJECTS.map((s) => {
            const has = data.certificates.includes(s.id)
            const done = subjectCompleted(s.id)
            const total = LESSONS[s.id].length
            return (
              <div key={s.id} className="rounded-2xl p-4 flex items-center gap-3 soft-shadow"
                style={{ background: has ? `linear-gradient(120deg, ${s.color2}, ${s.color})` : '#fff' }}>
                <Award size={30} className={has ? 'text-white' : 'text-slate-300'} />
                <div className="flex-1">
                  <div className={`font-bold ${has ? 'text-white' : 'text-slate-600'}`}>{s.name} Certificate</div>
                  <div className={`text-xs ${has ? 'text-white/90' : 'text-slate-400'}`}>
                    {has ? '🎉 Completed all lessons!' : `${done}/${total} lessons done`}
                  </div>
                </div>
                {!has && <span className="text-xs font-bold text-slate-300">{Math.round((done/total)*100)}%</span>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
