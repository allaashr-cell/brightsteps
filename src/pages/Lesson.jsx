import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { X, Volume2, ChevronLeft, ChevronRight, HelpCircle, RotateCcw } from 'lucide-react'
import { getSubject, getLesson } from '../data/curriculum'
import { useProgress } from '../hooks/useProgress'
import { speak, stopSpeaking, playTone } from '../speech'
import { audio } from '../lib/audio'

export default function Lesson() {
  const { subjectId, lessonId } = useParams()
  const nav = useNavigate()
  const { completeLesson } = useProgress()
  const subject = getSubject(subjectId)
  const lesson = getLesson(subjectId, lessonId)
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => () => stopSpeaking(), [])

  if (!subject || !lesson) {
    return <div className="p-8 text-center text-slate-500">Lesson not found.</div>
  }

  const cards = lesson.cards
  const card = cards[idx]
  const isLast = idx === cards.length - 1
  const isMath = lesson.type === 'math'
  const isQuran = lesson.type === 'quran'

  const say = () => {
    playTone('good')
    if (isQuran) {
      const url = audio.quran.ayah(lesson.surah, card.ayah)
      if (url) new Audio(url).play()
    } else {
      speak(card.speak || card.face, card.lang || 'en')
    }
  }

  const next = () => {
    if (isLast) {
      completeLesson(lesson.id, 1)
      playTone('good')
      setDone(true)
      return
    }
    setFlipped(false)
    setIdx((i) => i + 1)
  }
  const prev = () => {
    if (idx === 0) return
    setFlipped(false)
    setIdx((i) => i - 1)
  }

  const flip = () => {
    setFlipped((f) => !f)
    if (!flipped) say()
  }

  if (done) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center px-6 text-center"
        style={{ background: `linear-gradient(160deg, ${subject.color2}, ${subject.color})` }}>
        <div className="text-7xl anim-bob">🎉</div>
        <h2 className="text-white text-3xl font-extrabold mt-4">Great Job!</h2>
        <p className="text-white/90 mt-1">You finished <b>{lesson.title}</b></p>
        <p className="font-ar text-white/80 text-sm">أحسنت! لقد أكملت الدرس</p>
        <div className="flex gap-1 mt-3 text-4xl" aria-label="1 star earned">
          <span>⭐</span><span className="opacity-25">⭐</span><span className="opacity-25">⭐</span>
        </div>
        <div className="text-white/80 text-sm mt-1">Lesson completed</div>
        <div className="flex flex-col gap-3 mt-8 w-full max-w-xs">
          <button onClick={() => nav(`/quiz/${subjectId}/${lessonId}`)}
            className="bg-white rounded-2xl py-3.5 font-extrabold flex items-center justify-center gap-2 active:scale-95 transition"
            style={{ color: subject.color }}>
            <HelpCircle size={20} /> Take the Quiz
          </button>
          <button onClick={() => { setDone(false); setIdx(0); setFlipped(false) }}
            className="bg-white/20 text-white rounded-2xl py-3 font-bold flex items-center justify-center gap-2 active:scale-95 transition">
            <RotateCcw size={18} /> Learn Again
          </button>
          <button onClick={() => nav(`/subject/${subjectId}`)}
            className="text-white/90 font-semibold py-2">Back to lessons</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full flex flex-col" style={{ background: `linear-gradient(170deg, ${subject.color2}33, #f3f8fd)` }}>
      {/* top bar */}
      <div className="pt-[env(safe-area-inset-top)] px-4">
        <div className="pt-3 flex items-center gap-3">
          <button onClick={() => nav(`/subject/${subjectId}`)} className="w-10 h-10 rounded-full bg-white soft-shadow flex items-center justify-center text-slate-500 active:scale-90 transition">
            <X size={22} />
          </button>
          <div className="flex-1">
            <div className="h-2.5 rounded-full bg-white/70 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((idx + 1) / cards.length) * 100}%`, background: subject.color }} />
            </div>
          </div>
          <span className="text-sm font-bold text-slate-500">{idx + 1}/{cards.length}</span>
        </div>
        <h2 className="mt-3 font-bold text-slate-600 text-center">{lesson.emoji} {lesson.title}</h2>
      </div>

      {/* flashcard */}
      <div className="flex-1 flex items-center justify-center px-6">
        <button
          onClick={flip}
          className="w-full max-w-sm aspect-[4/5] rounded-[34px] bg-white card-shadow flex flex-col items-center justify-center p-6 active:scale-[0.98] transition relative anim-pop"
          key={idx}
        >
          <span className="absolute top-4 right-4 text-xs font-bold text-slate-300">tap to flip</span>
          {!flipped ? (
            isQuran ? (
              <div className="flex flex-col items-center justify-center text-center">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-extrabold text-white" style={{ background: subject.color }}>{card.emoji}</div>
                <div className="font-extrabold text-slate-800 leading-loose mt-3" style={{ fontSize: '1.7rem', fontFamily: 'Cairo, sans-serif' }}>{card.face}</div>
                <div className="font-ar text-xs text-slate-400 font-bold mt-2">اضغط للاستماع للتلاوة</div>
              </div>
            ) : (
              <>
                <div className="text-[26vw] sm:text-8xl leading-none select-none">{card.emoji?.length <= 4 ? card.emoji : ''}</div>
                <div
                  className="font-extrabold text-slate-800 leading-none mt-2"
                  style={{ fontSize: isMath ? '3rem' : (card.lang === 'ar' ? '4.5rem' : '4rem'), fontFamily: card.lang === 'ar' ? 'Cairo, sans-serif' : 'inherit' }}
                >
                  {card.face}
                </div>
                {card.emoji && card.emoji.length > 4 && (
                  <div className="text-2xl mt-3 leading-relaxed break-words max-w-full">{card.emoji}</div>
                )}
              </>
            )
          ) : (
            isQuran ? (
              <div className="anim-pop flex flex-col items-center text-center">
                <div className="text-4xl">📖</div>
                <div className="font-ar text-sm font-bold mt-2" style={{ color: subject.color }}>المعنى</div>
                <div className="font-extrabold text-xl text-slate-700 mt-2 leading-relaxed" style={{ fontFamily: 'Cairo, sans-serif' }}>{card.sub || card.face}</div>
              </div>
            ) : (
              <div className="anim-pop flex flex-col items-center">
                <div className="text-7xl">{card.emoji?.length <= 4 ? card.emoji : '🔤'}</div>
                <div className="font-extrabold text-3xl text-slate-800 mt-3 text-center" style={{ fontFamily: card.lang === 'ar' ? 'Cairo, sans-serif' : 'inherit' }}>
                  {card.sub || card.face}
                </div>
                {isMath && <div className="text-2xl mt-2 text-slate-400 break-words">{card.emoji}</div>}
              </div>
            )
          )}
        </button>
      </div>

      {/* controls */}
      <div className="px-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)]">
        <button
          onClick={say}
          className="w-full mb-3 rounded-2xl py-3.5 text-white font-extrabold flex items-center justify-center gap-2 active:scale-95 transition card-shadow"
          style={{ background: subject.color }}
        >
          <Volume2 size={22} /> {isQuran ? 'استمع للتلاوة' : 'Listen 🔊'}
        </button>
        <div className="flex gap-3">
          <button onClick={prev} disabled={idx === 0}
            className="flex-1 rounded-2xl py-3 bg-white soft-shadow font-bold text-slate-500 flex items-center justify-center gap-1 disabled:opacity-40 active:scale-95 transition">
            <ChevronLeft size={20} /> Back
          </button>
          <button onClick={next}
            className="flex-[1.4] rounded-2xl py-3 bg-slate-800 text-white font-bold flex items-center justify-center gap-1 active:scale-95 transition">
            {isLast ? 'Finish' : 'Next'} <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
