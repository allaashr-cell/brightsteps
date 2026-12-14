import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { X, Volume2, Check, RotateCcw, ArrowRight } from 'lucide-react'
import { getSubject, getLesson } from '../data/curriculum'
import { buildQuiz } from '../data/quiz'
import { useProgress } from '../hooks/useProgress'
import { speak, stopSpeaking, playTone } from '../speech'
import { audio } from '../lib/audio'

export default function Quiz() {
  const { subjectId, lessonId } = useParams()
  const nav = useNavigate()
  const { recordQuiz } = useProgress()
  const subject = getSubject(subjectId)
  const lesson = getLesson(subjectId, lessonId)

  const [seed, setSeed] = useState(0)
  const questions = useMemo(() => (lesson ? buildQuiz(lesson) : []), [lessonId, seed]) // eslint-disable-line
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [answers, setAnswers] = useState({})
  const [finished, setFinished] = useState(false)

  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    // auto play prompt sound for the new question
    const q = questions[idx]
    if (q && !finished && q.kind !== 'quran') speak(q.speak, q.lang || 'en')
  }, [idx, questions, finished])

  if (!subject || !lesson || questions.length === 0) {
    return <div className="p-8 text-center text-slate-500">No quiz available.</div>
  }

  const q = questions[idx]
  const isLast = idx === questions.length - 1

  const choose = (key) => {
    if (picked != null) return
    setPicked(key)
    setAnswers((prev) => ({ ...prev, [q.id]: key }))
    const isRight = key === q.answerKey
    if (isRight) playTone('good')
    else playTone('bad')
  }

  const proceed = () => {
    if (isLast) {
      const correct = questions.reduce((total, question) => (
        total + (answers[question.id] === question.answerKey ? 1 : 0)
      ), 0)
      const pct = Math.round((correct / questions.length) * 100)
      recordQuiz(lesson.id, pct, subjectId)
      setFinished(true)
      return
    }
    setPicked(null)
    setIdx((i) => i + 1)
  }

  const retry = () => {
    setSeed((s) => s + 1)
    setIdx(0); setPicked(null); setAnswers({}); setFinished(false)
  }

  if (finished) {
    const correct = questions.reduce((total, question) => (
      total + (answers[question.id] === question.answerKey ? 1 : 0)
    ), 0)
    const pct = Math.round((correct / questions.length) * 100)
    const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1
    const msg = pct >= 90 ? 'Amazing! 🌟' : pct >= 60 ? 'Well done! 👍' : 'Keep trying! 💪'
    return (
      <div className="min-h-full flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
        style={{ background: `linear-gradient(160deg, ${subject.color2}, ${subject.color})` }}>
        {pct >= 60 && [...Array(12)].map((_, i) => (
          <span key={i} className="absolute text-2xl" style={{
            left: `${(i * 8 + 5) % 95}%`, top: '-5%',
            animation: `confetti-fall ${1 + (i % 5) * 0.3}s ${i * 0.12}s ease-in forwards`,
          }}>{['🎉','⭐','🎊','🌟'][i % 4]}</span>
        ))}
        <div className="text-7xl anim-bob">{pct >= 90 ? '🏆' : pct >= 60 ? '🎉' : '🌱'}</div>
        <h2 className="text-white text-3xl font-extrabold mt-3">{msg}</h2>
        <div className="flex gap-1 mt-3 text-4xl">
          {[0,1,2].map((s) => <span key={s} style={{ opacity: s < stars ? 1 : 0.3 }}>⭐</span>)}
        </div>
        <div className="bg-white/20 rounded-2xl px-6 py-3 mt-4 text-white">
          <div className="text-4xl font-extrabold">{pct}%</div>
          <div className="text-sm">{correct} / {questions.length} correct</div>
        </div>
        <div className="flex flex-col gap-3 mt-8 w-full max-w-xs">
          <button onClick={retry} className="bg-white rounded-2xl py-3.5 font-extrabold flex items-center justify-center gap-2 active:scale-95 transition" style={{ color: subject.color }}>
            <RotateCcw size={20} /> Try Again
          </button>
          <button onClick={() => nav(`/subject/${subjectId}`)} className="bg-white/20 text-white rounded-2xl py-3 font-bold active:scale-95 transition">
            Back to lessons
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full flex flex-col" style={{ background: `linear-gradient(170deg, ${subject.color2}33, #f3f8fd)` }}>
      <div className="pt-[env(safe-area-inset-top)] px-4">
        <div className="pt-3 flex items-center gap-3">
          <button onClick={() => nav(`/subject/${subjectId}`)} className="w-10 h-10 rounded-full bg-white soft-shadow flex items-center justify-center text-slate-500 active:scale-90 transition">
            <X size={22} />
          </button>
          <div className="flex-1 h-2.5 rounded-full bg-white/70 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((idx + 1) / questions.length) * 100}%`, background: subject.color }} />
          </div>
          <span className="text-sm font-bold text-slate-500">{idx + 1}/{questions.length}</span>
        </div>
      </div>

      {/* prompt */}
      <div className="flex-1 flex flex-col items-center justify-center px-6" key={idx}>
        <div className="anim-pop bg-white rounded-[30px] card-shadow w-full max-w-sm p-7 flex flex-col items-center text-center">
          <p className="text-sm font-bold text-slate-400 mb-3">{
            q.kind === 'math' ? 'Solve it!' :
            q.kind === 'quran' ? 'ما معنى هذه الآية؟' :
            q.emojiPrompt ? (q.lang === 'ar' ? 'اختر الكلمة المناسبة للصورة' : 'What is this?') :
            (q.lang === 'ar' ? 'اختر الصورة المناسبة' : 'Pick the picture')
          }</p>
          <div
            className="leading-normal mb-1"
            style={{ fontSize: q.emojiPrompt ? '5rem' : q.kind === 'math' ? '2.6rem' : q.kind === 'quran' ? '1.6rem' : '3.5rem', fontFamily: q.lang === 'ar' ? 'Cairo, sans-serif' : 'inherit', fontWeight: q.kind === 'quran' ? 700 : 800 }}
          >
            {q.prompt}
          </div>
          {q.promptSub && !q.emojiPrompt && <div className="text-slate-400 text-sm font-semibold">{q.promptSub}</div>}
          <button onClick={() => {
            playTone('good')
            if (q.kind === 'quran') { const u = audio.quran.ayah(q.surah, q.ayah); if (u) new Audio(u).play() }
            else speak(q.speak, q.lang || 'en')
          }}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full active:scale-95 transition"
            style={{ background: `${subject.color}1a`, color: subject.color }}>
            <Volume2 size={16} /> {q.kind === 'quran' ? 'استمع' : 'Listen'}
          </button>
        </div>
      </div>

      {/* options */}
      <div className="px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)]">
        <div className="grid grid-cols-2 gap-3 mb-3">
          {q.options.map((opt, i) => {
            const isAns = opt.key === q.answerKey
            const isPicked = picked === opt.key
            let cls = 'bg-white text-slate-700'
            if (picked != null) {
              if (isAns) cls = 'bg-green-500 text-white'
              else if (isPicked) cls = 'bg-red-400 text-white'
              else cls = 'bg-white text-slate-300'
            }
            return (
              <button
                key={i}
                onClick={() => choose(opt.key)}
                disabled={picked != null}
                className={`relative rounded-2xl min-h-[86px] py-3 px-3 font-extrabold soft-shadow active:scale-95 transition flex flex-col gap-1 items-center justify-center ${cls}`}
                style={{ fontFamily: q.lang === 'ar' && q.kind !== 'math' ? 'Cairo, sans-serif' : 'inherit' }}
              >
                <span style={{ fontSize: opt.label.length <= 4 ? '2rem' : '1.15rem', lineHeight: 1.15 }}>{opt.label}</span>
                {opt.sub && <span className="text-xs font-bold opacity-75 leading-tight">{opt.sub}</span>}
                {picked != null && isAns && (
                  <span className="absolute top-1.5 right-1.5"><Check size={18} strokeWidth={3} /></span>
                )}
              </button>
            )
          })}
        </div>
        <button
          onClick={proceed}
          disabled={picked == null}
          className="w-full rounded-2xl py-3.5 font-extrabold text-white flex items-center justify-center gap-2 disabled:opacity-40 active:scale-95 transition"
          style={{ background: subject.color }}
        >
          {isLast ? 'See Results' : 'Next'} <ArrowRight size={20} />
        </button>
      </div>
    </div>
  )
}
