import { useState, useEffect, useMemo, useRef } from 'react'
import { X, Volume2, Check, ArrowRight, Clock } from 'lucide-react'
import { SUBJECTS, LESSONS } from '../../data/curriculum'
import { buildQuiz } from '../../data/quiz'
import { useProgress } from '../../hooks/useProgress'
import { speak, stopSpeaking, playTone } from '../../speech'

/* ---------- helpers ---------- */
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

function ActivityHeader({ accent, idx, total, onExit, title, titleAr }) {
  return (
    <div className="pt-[env(safe-area-inset-top)] px-4">
      <div className="pt-3 flex items-center gap-3">
        <button onClick={onExit} className="w-10 h-10 rounded-full bg-white soft-shadow flex items-center justify-center text-slate-500 active:scale-90 transition">
          <X size={22} />
        </button>
        <div className="flex-1 h-2.5 rounded-full bg-white/70 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((idx + 1) / total) * 100}%`, background: accent }} />
        </div>
        <span className="text-sm font-bold text-slate-500">{idx + 1}/{total}</span>
      </div>
      <h2 className="mt-3 text-center font-extrabold text-slate-600">{title}</h2>
      <p className="text-center font-ar text-xs text-slate-400 -mt-0.5">{titleAr}</p>
    </div>
  )
}

function ActivityDone({ accent, emoji, title, titleAr, score, total, points, onExit }) {
  return (
    <div className="min-h-full flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
      style={{ background: 'conic-gradient(from 0deg,#ff6b9d,#feca57,#48dbfb,#1dd1a1,#ff6b9d)' }}>
      {[...Array(14)].map((_, i) => (
        <span key={i} className="absolute text-2xl" style={{ left: `${(i * 7 + 4) % 95}%`, top: '-5%', animation: `confetti-fall ${1 + (i % 5) * 0.3}s ${i * 0.1}s ease-in forwards` }}>{['🎉', '⭐', '🎊', '🌟', '🏅'][i % 5]}</span>
      ))}
      <div className="text-7xl anim-bob">{emoji}</div>
      <h2 className="text-white text-3xl font-extrabold mt-3 drop-shadow">{title}</h2>
      <p className="font-ar text-white/90">{titleAr}</p>
      <div className="bg-white/25 rounded-2xl px-6 py-3 mt-4 text-white">
        <div className="text-4xl font-extrabold">{score}/{total}</div>
        <div className="text-sm">+{points} points</div>
      </div>
      <button onClick={onExit} className="mt-8 bg-white rounded-2xl py-3.5 px-10 font-extrabold active:scale-95 transition" style={{ color: accent }}>
        More Challenges
      </button>
    </div>
  )
}

/* ===================================================================
   1) DAILY QUIZ — mixed questions from every subject
=================================================================== */
function buildDaily() {
  const all = []
  SUBJECTS.forEach((s) => {
    const lessons = (LESSONS[s.id] || []).filter((l) => l.type !== 'quran')
    const lesson = lessons[Math.floor(Math.random() * lessons.length)]
    if (lesson) {
      const qs = buildQuiz(lesson, 2).map((q) => ({ ...q, color: s.color }))
      all.push(...qs)
    }
  })
  return shuffle(all).slice(0, 6)
}

export function DailyQuiz({ onExit }) {
  const { markDaily } = useProgress()
  const questions = useMemo(() => buildDaily(), [])
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)

  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    const q = questions[idx]
    if (q && !finished) speak(q.speak, q.lang || 'en')
  }, [idx, questions, finished])

  if (questions.length === 0) return <div className="p-8 text-center">Loading…</div>
  const q = questions[idx]
  const accent = q.color || '#f2922e'
  const isLast = idx === questions.length - 1

  const choose = (key) => {
    if (picked != null) return
    setPicked(key)
    if (key === q.answerKey) { setCorrect((c) => c + 1); playTone('good') } else playTone('bad')
  }
  const proceed = () => {
    if (isLast) { markDaily(); playTone('good'); setFinished(true); return }
    setPicked(null); setIdx((i) => i + 1)
  }

  if (finished) return <ActivityDone accent={accent} emoji="🎯" title="Challenge Done!" titleAr="أحسنت!" score={correct} total={questions.length} points={25} onExit={onExit} />

  return (
    <div className="min-h-full flex flex-col" style={{ background: `linear-gradient(170deg, ${accent}22, #f3f8fd)` }}>
      <ActivityHeader accent={accent} idx={idx} total={questions.length} onExit={onExit} title="🎯 Daily Quiz" titleAr="اختبار اليوم" />
      <div className="flex-1 flex flex-col items-center justify-center px-6" key={idx}>
        <div className="anim-pop bg-white rounded-[30px] card-shadow w-full max-w-sm p-7 flex flex-col items-center text-center">
          <div className="leading-none mb-1" style={{ fontSize: q.emojiPrompt ? '5rem' : q.kind === 'math' ? '2.6rem' : '3.5rem', fontFamily: q.lang === 'ar' ? 'Cairo, sans-serif' : 'inherit', fontWeight: 800 }}>
            {q.prompt}
          </div>
          {q.promptSub && !q.emojiPrompt && <div className="text-slate-400 text-sm font-semibold">{q.promptSub}</div>}
          <button onClick={() => { playTone('good'); speak(q.speak, q.lang || 'en') }} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full active:scale-95 transition" style={{ background: `${accent}1a`, color: accent }}>
            <Volume2 size={16} /> Listen
          </button>
        </div>
      </div>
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
              <button key={i} onClick={() => choose(opt.key)} disabled={picked != null}
                className={`relative rounded-2xl py-5 px-3 font-extrabold soft-shadow active:scale-95 transition flex items-center justify-center ${cls}`}
                style={{ fontSize: opt.label.length <= 2 ? '2rem' : '1.25rem', fontFamily: q.lang === 'ar' && q.kind !== 'math' ? 'Cairo, sans-serif' : 'inherit' }}>
                {opt.label}
                {picked != null && isAns && <span className="absolute top-1.5 right-1.5"><Check size={18} strokeWidth={3} /></span>}
              </button>
            )
          })}
        </div>
        <button onClick={proceed} disabled={picked == null} className="w-full rounded-2xl py-3.5 font-extrabold text-white flex items-center justify-center gap-2 disabled:opacity-40 active:scale-95 transition" style={{ background: accent }}>
          {isLast ? 'Finish' : 'Next'} <ArrowRight size={20} />
        </button>
      </div>
    </div>
  )
}

/* ===================================================================
   2) TRUE OR FALSE
=================================================================== */
const TF_POOL = [
  { t: '🐘 is bigger than 🐜', a: true },
  { t: '☀️ comes out at night', a: false },
  { t: '🐟 lives in the water', a: true },
  { t: '2 + 1 = 3', a: true },
  { t: '🍎 is a vegetable', a: false },
  { t: '5 is more than 9', a: false },
  { t: '🐮 says "moo"', a: true },
  { t: '🧊 ice is hot', a: false },
  { t: '🌙 we see it at night', a: true },
  { t: '🐦 a bird can fly', a: true },
  { t: '3 + 3 = 6', a: true },
  { t: '🚗 a car can swim', a: false },
  { t: '🦷 we brush our teeth', a: true },
  { t: '10 is less than 2', a: false },
  { t: '🌧️ rain comes from clouds', a: true },
  { t: '🐢 a turtle is very fast', a: false },
]

export function TrueFalse({ onExit }) {
  const accent = '#7c5cff'
  const { addPoints } = useProgress()
  const rounds = useMemo(() => shuffle(TF_POOL).slice(0, 6), [])
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  useEffect(() => () => stopSpeaking(), [])
  const q = rounds[idx]
  const isLast = idx === rounds.length - 1

  const choose = (val) => {
    if (picked != null) return
    setPicked(val)
    const right = val === q.a
    if (right) { setScore((s) => s + 1); playTone('good') } else playTone('bad')
    setTimeout(() => {
      if (isLast) setFinished(true)
      else { setPicked(null); setIdx((i) => i + 1) }
    }, 850)
  }

  if (finished) return <ActivityDone accent={accent} emoji="🤔" title="Great Thinking!" titleAr="تفكير رائع!" score={score} total={rounds.length} points={score * 5} onExit={() => { addPoints(score * 5); onExit() }} />

  return (
    <div className="min-h-full flex flex-col" style={{ background: `linear-gradient(170deg, ${accent}22, #f3f8fd)` }}>
      <ActivityHeader accent={accent} idx={idx} total={rounds.length} onExit={onExit} title="✅ True or False" titleAr="صح أم خطأ" />
      <div className="flex-1 flex flex-col items-center justify-center px-6" key={idx}>
        <div className="anim-pop bg-white rounded-[30px] card-shadow w-full max-w-sm p-8 flex flex-col items-center text-center min-h-[180px] justify-center">
          <div className="text-2xl font-extrabold text-slate-700 leading-snug">{q.t}</div>
        </div>
      </div>
      <div className="px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] grid grid-cols-2 gap-3">
        {[{ v: true, l: 'TRUE', ar: 'صح', c: '#22c55e', e: '✔️' }, { v: false, l: 'FALSE', ar: 'خطأ', c: '#ef4444', e: '✖️' }].map((b) => {
          let style = { background: b.c }
          if (picked != null) {
            const isCorrectBtn = b.v === q.a
            if (!isCorrectBtn) style = { background: '#cbd5e1' }
          }
          return (
            <button key={b.l} onClick={() => choose(b.v)} disabled={picked != null}
              className="rounded-2xl py-5 font-extrabold text-white soft-shadow active:scale-95 transition flex flex-col items-center gap-0.5" style={style}>
              <span className="text-3xl">{b.e}</span>
              <span>{b.l}</span>
              <span className="font-ar text-xs text-white/90">{b.ar}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ===================================================================
   3) ODD ONE OUT — find the one that does not belong
=================================================================== */
const GROUPS = {
  animals: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐨', '🐮', '🐷'],
  food: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🥕', '🍪', '🍰', '🍕'],
  vehicles: ['🚗', '🚌', '🚕', '🚓', '🚲', '✈️', '🚂', '🚁', '🚜', '🛵'],
  nature: ['🌳', '🌸', '🌻', '🍂', '🌵', '🌴', '🍀', '🌿', '🌷', '🌲'],
}
function buildOdd() {
  const keys = Object.keys(GROUPS)
  return [...Array(6)].map(() => {
    const [main, other] = shuffle(keys)
    const three = shuffle(GROUPS[main]).slice(0, 3)
    const odd = shuffle(GROUPS[other])[0]
    const opts = shuffle([...three.map((e) => ({ e, odd: false })), { e: odd, odd: true }])
    return opts
  })
}

export function OddOneOut({ onExit }) {
  const accent = '#ff7a59'
  const { addPoints } = useProgress()
  const rounds = useMemo(() => buildOdd(), [])
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const opts = rounds[idx]
  const isLast = idx === rounds.length - 1

  const choose = (i) => {
    if (picked != null) return
    setPicked(i)
    if (opts[i].odd) { setScore((s) => s + 1); playTone('good') } else playTone('bad')
    setTimeout(() => {
      if (isLast) { setFinished(true) }
      else { setPicked(null); setIdx((k) => k + 1) }
    }, 850)
  }

  if (finished) return <ActivityDone accent={accent} emoji="🔍" title="Sharp Eyes!" titleAr="عين ثاقبة!" score={score} total={rounds.length} points={score * 5} onExit={() => { addPoints(score * 5); onExit() }} />

  return (
    <div className="min-h-full flex flex-col" style={{ background: `linear-gradient(170deg, ${accent}22, #f3f8fd)` }}>
      <ActivityHeader accent={accent} idx={idx} total={rounds.length} onExit={onExit} title="🔍 Odd One Out" titleAr="ما الذي لا ينتمي؟" />
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <p className="text-center font-bold text-slate-500 mb-4">Tap the one that is different</p>
        <div className="grid grid-cols-2 gap-4 w-full max-w-xs" key={idx}>
          {opts.map((o, i) => {
            let cls = 'bg-white'
            if (picked != null) {
              if (o.odd) cls = 'bg-green-500'
              else if (picked === i) cls = 'bg-red-400'
              else cls = 'bg-white opacity-50'
            }
            return (
              <button key={i} onClick={() => choose(i)} disabled={picked != null}
                className={`anim-pop aspect-square rounded-3xl card-shadow flex items-center justify-center text-5xl active:scale-95 transition ${cls}`}
                style={{ animationDelay: `${i * 0.05}s` }}>
                {o.e}
              </button>
            )
          })}
        </div>
      </div>
      <div className="h-10 pb-[env(safe-area-inset-bottom,0px)]" />
    </div>
  )
}

/* ===================================================================
   4) WHAT COMES NEXT — number patterns
=================================================================== */
function buildSeq() {
  return [...Array(6)].map(() => {
    const steps = [1, 2, 5, 10]
    const dir = Math.random() < 0.25 ? -1 : 1
    const step = steps[randInt(0, steps.length - 1)]
    let start = dir === 1 ? randInt(0, 6) * step + step : randInt(6, 12) * step
    const seq = [start, start + step * dir, start + step * 2 * dir, start + step * 3 * dir]
    const answer = start + step * 4 * dir
    const wrongs = new Set()
    while (wrongs.size < 2) {
      const w = answer + step * (randInt(-2, 2) || 1)
      if (w !== answer && w >= 0) wrongs.add(w)
    }
    const options = shuffle([answer, ...wrongs])
    return { seq, answer, options }
  })
}

export function NextInSequence({ onExit }) {
  const accent = '#2fb8c6'
  const { addPoints } = useProgress()
  const rounds = useMemo(() => buildSeq(), [])
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const q = rounds[idx]
  const isLast = idx === rounds.length - 1

  const choose = (val) => {
    if (picked != null) return
    setPicked(val)
    if (val === q.answer) { setScore((s) => s + 1); playTone('good') } else playTone('bad')
    setTimeout(() => {
      if (isLast) setFinished(true)
      else { setPicked(null); setIdx((k) => k + 1) }
    }, 850)
  }

  if (finished) return <ActivityDone accent={accent} emoji="🧮" title="Number Star!" titleAr="نجم الأرقام!" score={score} total={rounds.length} points={score * 5} onExit={() => { addPoints(score * 5); onExit() }} />

  return (
    <div className="min-h-full flex flex-col" style={{ background: `linear-gradient(170deg, ${accent}22, #f3f8fd)` }}>
      <ActivityHeader accent={accent} idx={idx} total={rounds.length} onExit={onExit} title="🧮 What Comes Next?" titleAr="ما العدد التالي؟" />
      <div className="flex-1 flex flex-col items-center justify-center px-6" key={idx}>
        <div className="flex items-center gap-2 flex-wrap justify-center max-w-sm">
          {q.seq.map((n, i) => (
            <div key={i} className="anim-pop w-16 h-16 rounded-2xl bg-white card-shadow flex items-center justify-center text-3xl font-extrabold text-slate-700" style={{ animationDelay: `${i * 0.06}s` }}>{n}</div>
          ))}
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-extrabold text-white anim-bob" style={{ background: accent }}>?</div>
        </div>
      </div>
      <div className="px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] grid grid-cols-3 gap-3">
        {q.options.map((val, i) => {
          let cls = 'bg-white text-slate-700'
          if (picked != null) {
            if (val === q.answer) cls = 'bg-green-500 text-white'
            else if (picked === val) cls = 'bg-red-400 text-white'
            else cls = 'bg-white text-slate-300'
          }
          return (
            <button key={i} onClick={() => choose(val)} disabled={picked != null}
              className={`rounded-2xl py-5 font-extrabold text-2xl soft-shadow active:scale-95 transition ${cls}`}>{val}</button>
          )
        })}
      </div>
    </div>
  )
}

/* ===================================================================
   5) SPEED MATH — beat the clock (30s)
=================================================================== */
function makeProblem() {
  const add = Math.random() < 0.6
  let a, b, answer, text
  if (add) { a = randInt(1, 9); b = randInt(1, 9); answer = a + b; text = `${a} + ${b}` }
  else { a = randInt(2, 9); b = randInt(1, a); answer = a - b; text = `${a} − ${b}` }
  const wrongs = new Set()
  while (wrongs.size < 2) {
    const w = answer + (randInt(-3, 3) || 1)
    if (w !== answer && w >= 0) wrongs.add(w)
  }
  return { text, answer, options: shuffle([answer, ...wrongs]) }
}

export function SpeedMath({ onExit }) {
  const accent = '#f5a623'
  const { addPoints } = useProgress()
  const [time, setTime] = useState(30)
  const [problem, setProblem] = useState(() => makeProblem())
  const [score, setScore] = useState(0)
  const [flash, setFlash] = useState(null)
  const [finished, setFinished] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    timer.current = setInterval(() => {
      setTime((t) => {
        if (t <= 1) { clearInterval(timer.current); setFinished(true); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer.current)
  }, [])

  const choose = (val) => {
    if (finished) return
    if (val === problem.answer) { setScore((s) => s + 1); setFlash('good'); playTone('good') }
    else { setFlash('bad'); playTone('bad') }
    setProblem(makeProblem())
    setTimeout(() => setFlash(null), 200)
  }

  if (finished) return <ActivityDone accent={accent} emoji="⚡" title="Time's Up!" titleAr="انتهى الوقت!" score={score} total={score} points={score * 4} onExit={() => { addPoints(score * 4); onExit() }} />

  return (
    <div className="min-h-full flex flex-col transition-colors" style={{ background: flash === 'good' ? '#dcfce7' : flash === 'bad' ? '#fee2e2' : `linear-gradient(170deg, ${accent}22, #f3f8fd)` }}>
      <div className="pt-[env(safe-area-inset-top)] px-4">
        <div className="pt-3 flex items-center gap-3">
          <button onClick={onExit} className="w-10 h-10 rounded-full bg-white soft-shadow flex items-center justify-center text-slate-500 active:scale-90 transition">
            <X size={22} />
          </button>
          <div className="flex-1 flex items-center justify-center gap-2 font-extrabold" style={{ color: time <= 5 ? '#ef4444' : accent }}>
            <Clock size={20} /> {time}s
          </div>
          <span className="text-sm font-bold text-slate-500">⭐ {score}</span>
        </div>
        <h2 className="mt-3 text-center font-extrabold text-slate-600">⚡ Speed Math</h2>
        <p className="text-center font-ar text-xs text-slate-400 -mt-0.5">الرياضيات السريعة</p>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="bg-white rounded-[30px] card-shadow w-full max-w-sm py-10 flex items-center justify-center" key={problem.text}>
          <div className="text-5xl font-extrabold text-slate-700 anim-pop">{problem.text} = ?</div>
        </div>
      </div>
      <div className="px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] grid grid-cols-3 gap-3">
        {problem.options.map((val, i) => (
          <button key={i} onClick={() => choose(val)}
            className="rounded-2xl py-6 font-extrabold text-2xl bg-white text-slate-700 soft-shadow active:scale-90 transition">{val}</button>
        ))}
      </div>
    </div>
  )
}
