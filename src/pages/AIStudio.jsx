import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles, FileText, Image as ImageIcon, FileUp, Wand2, Volume2,
  ChevronLeft, BookOpen, ListChecks, Trash2, Loader2, CheckCircle2, XCircle, Plus,
} from 'lucide-react'
import { ai } from '../lib/ai'
import { storage } from '../lib/storage'
import { db } from '../lib/db'
import { speak, playTone } from '../speech'

const COLL = 'ai_lessons'

/* ─── helpers ─────────────────────────────────────────── */
function parseJSON(text) {
  if (!text) return null
  let t = String(text).trim()
  // strip code fences
  t = t.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
  // grab first {...}
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start === -1 || end === -1) return null
  try { return JSON.parse(t.slice(start, end + 1)) } catch { return null }
}

const PROMPT = `You are a friendly teacher for 5-7 year old Grade 1 children (Pakistan English-medium curriculum).
Read the lesson material provided and turn it into a simple, fun mini-lesson.
Return ONLY a JSON object (no prose, no code fence) with EXACTLY these fields:
{
  "title": "short English title",
  "titleAr": "the title in Arabic",
  "emoji": "one emoji that fits the topic",
  "explanation": "3 to 5 very short, simple sentences a 6-year-old understands (English)",
  "explanationAr": "the same explanation in simple Arabic",
  "vocab": [ { "word": "key word (English)", "meaning": "meaning in Arabic" } ],   // 4 to 6 items
  "quiz": [ { "question": "simple English question", "choices": ["a","b","c"], "answer": 0 } ]  // 4 to 6 items, answer = index of correct choice
}
Keep language extremely simple and cheerful. Make the quiz directly about the material.`

/* ─── main ────────────────────────────────────────────── */
export default function AIStudio() {
  const nav = useNavigate()
  const [view, setView] = useState('list')   // list | create | view
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const rows = await db.select(COLL, {}, { order: { column: 'created_at', ascending: false } })
      setLessons(rows || [])
    } catch { setLessons([]) }
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const openLesson = (l) => { setActive(l); setView('view') }

  const remove = async (id) => {
    try { await db.delete(COLL, id) } catch { /* ignore */ }
    setLessons((p) => p.filter((x) => x.id !== id))
  }

  if (view === 'create') {
    return <Create onDone={(saved) => { setActive(saved); load(); setView('view') }} onBack={() => setView('list')} />
  }
  if (view === 'view' && active) {
    return <Viewer lesson={active.data || active} onBack={() => { setActive(null); setView('list') }} />
  }

  return (
    <div className="min-h-full px-4 pt-[env(safe-area-inset-top)] pb-28 max-w-md mx-auto">
      <div className="pt-4 flex items-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white card-shadow anim-bob">
          <Sparkles size={28} />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-700 leading-tight">Smart Tutor</h1>
          <p className="font-ar text-sm text-slate-400">المعلّم الذكي</p>
        </div>
      </div>

      <p className="text-sm text-slate-500 font-semibold mt-4 leading-relaxed">
        Upload any lesson — text, a photo of the book, or a PDF — and I'll make a fun kid-friendly explanation and a quiz! ✨
        <span className="block font-ar text-slate-400 mt-1">ارفع أي درس وسأشرحه للطفل وأصنع له اختبارًا.</span>
      </p>

      <button
        onClick={() => setView('create')}
        className="mt-5 w-full rounded-[24px] p-[3px] active:scale-[0.98] transition card-shadow"
        style={{ background: 'conic-gradient(from 0deg,#a855f7,#ec4899,#f59e0b,#a855f7)' }}
      >
        <div className="bg-white rounded-[21px] py-4 flex items-center justify-center gap-2.5">
          <Wand2 className="text-violet-500" size={24} />
          <span className="font-extrabold text-slate-700 text-lg">Create a Lesson</span>
        </div>
      </button>

      <div className="flex items-center gap-2 mt-7 mb-3 px-1">
        <BookOpen size={18} className="text-violet-400" />
        <h2 className="font-extrabold text-slate-600">My Lessons</h2>
        <span className="font-ar text-xs text-slate-400">دروسي</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="animate-spin text-violet-400" size={28} /></div>
      ) : lessons.length === 0 ? (
        <div className="text-center py-10 px-6 bg-white/70 rounded-[24px] soft-shadow">
          <div className="text-5xl mb-2">📚</div>
          <p className="text-slate-500 font-bold">No lessons yet</p>
          <p className="text-xs text-slate-400 mt-1">Tap "Create a Lesson" to make your first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {lessons.map((row, i) => {
            const l = row.data || row
            return (
              <div
                key={row.id}
                onClick={() => openLesson(row)}
                className="anim-float bg-white rounded-[22px] p-3.5 flex items-center gap-3 soft-shadow active:scale-[0.98] transition cursor-pointer"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center text-2xl shrink-0">{l.emoji || '📘'}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-slate-700 truncate">{l.title}</div>
                  <div className="font-ar text-xs text-slate-400 truncate">{l.titleAr}</div>
                  <div className="flex gap-2 mt-1">
                    <span className="text-[10px] font-bold text-violet-500 bg-violet-50 rounded-full px-2 py-0.5">{l.vocab?.length || 0} words</span>
                    <span className="text-[10px] font-bold text-amber-500 bg-amber-50 rounded-full px-2 py-0.5">{l.quiz?.length || 0} quiz</span>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); remove(row.id) }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 active:text-rose-400 active:bg-rose-50 transition shrink-0"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ─── create flow ─────────────────────────────────────── */
function Create({ onDone, onBack }) {
  const [mode, setMode] = useState('text')   // text | photo | pdf
  const [text, setText] = useState('')
  const [fileUrl, setFileUrl] = useState(null)
  const [fileName, setFileName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  const pickFile = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setError(''); setUploading(true); setFileUrl(null)
    try {
      const { url } = await storage.upload(f, f.name)
      setFileUrl(url); setFileName(f.name)
    } catch {
      setError('Upload failed — please try again.')
    }
    setUploading(false)
  }

  const canGenerate = mode === 'text' ? text.trim().length > 8 : !!fileUrl

  const generate = async () => {
    setBusy(true); setError('')
    try {
      let res
      if (mode === 'text') {
        res = await ai.run(`${PROMPT}\n\nLESSON MATERIAL:\n${text.trim()}`)
      } else if (mode === 'photo') {
        res = await ai.run(PROMPT, { images: [fileUrl] })
      } else {
        res = await ai.run(PROMPT, { pdfs: [fileUrl] })
      }
      const parsed = parseJSON(res.text)
      if (!parsed || !parsed.title || !Array.isArray(parsed.quiz)) {
        setError("I couldn't read that clearly. Try clearer text or a sharper photo.")
        setBusy(false)
        return
      }
      // sanitize
      const lesson = {
        title: String(parsed.title).slice(0, 80),
        titleAr: String(parsed.titleAr || '').slice(0, 80),
        emoji: (parsed.emoji || '📘').slice(0, 4),
        explanation: String(parsed.explanation || ''),
        explanationAr: String(parsed.explanationAr || ''),
        vocab: Array.isArray(parsed.vocab) ? parsed.vocab.slice(0, 8).map((v) => ({ word: String(v.word || ''), meaning: String(v.meaning || '') })) : [],
        quiz: parsed.quiz.slice(0, 8).map((q) => ({
          question: String(q.question || ''),
          choices: (Array.isArray(q.choices) ? q.choices : []).slice(0, 4).map(String),
          answer: Number.isInteger(q.answer) ? q.answer : 0,
        })).filter((q) => q.question && q.choices.length >= 2),
        createdAt: new Date().toISOString(),
      }
      const saved = await db.insert(COLL, lesson)
      playTone('good')
      onDone(saved)
    } catch (e) {
      setError('Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  const MODES = [
    { id: 'text', icon: FileText, label: 'Type / Paste', ar: 'نص' },
    { id: 'photo', icon: ImageIcon, label: 'Photo', ar: 'صورة' },
    { id: 'pdf', icon: FileUp, label: 'PDF', ar: 'ملف' },
  ]

  return (
    <div className="min-h-full px-4 pt-[env(safe-area-inset-top)] pb-28 max-w-md mx-auto">
      <button onClick={onBack} className="mt-3 flex items-center gap-1 text-slate-500 font-bold active:scale-95 transition">
        <ChevronLeft size={20} /> Back
      </button>

      <h1 className="text-xl font-extrabold text-slate-700 mt-3 flex items-center gap-2">
        <Wand2 className="text-violet-500" size={22} /> New Lesson
      </h1>

      {/* mode tabs */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        {MODES.map((m) => {
          const on = mode === m.id
          return (
            <button
              key={m.id}
              onClick={() => { setMode(m.id); setError('') }}
              className="rounded-2xl py-3 flex flex-col items-center gap-1 transition active:scale-95"
              style={{
                background: on ? 'linear-gradient(150deg,#a855f7,#ec4899)' : '#fff',
                color: on ? '#fff' : '#64748b',
                boxShadow: on ? '0 8px 18px -6px rgba(168,85,247,.5)' : '0 4px 12px -6px rgba(40,80,140,.25)',
              }}
            >
              <m.icon size={22} />
              <span className="text-[11px] font-extrabold">{m.label}</span>
            </button>
          )
        })}
      </div>

      {/* input */}
      <div className="mt-4">
        {mode === 'text' ? (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type the lesson here… e.g. 'The cow gives us milk. The cow is a farm animal…'"
            className="w-full h-44 rounded-[22px] p-4 bg-white soft-shadow text-slate-700 font-semibold placeholder:text-slate-300 outline-none resize-none border-2 border-transparent focus:border-violet-300 transition"
          />
        ) : (
          <div>
            <input
              ref={fileRef}
              type="file"
              accept={mode === 'photo' ? 'image/*' : 'application/pdf'}
              capture={mode === 'photo' ? 'environment' : undefined}
              onChange={pickFile}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full h-44 rounded-[22px] bg-white soft-shadow flex flex-col items-center justify-center gap-2 border-2 border-dashed border-violet-200 active:scale-[0.98] transition"
            >
              {uploading ? (
                <Loader2 className="animate-spin text-violet-400" size={30} />
              ) : fileUrl ? (
                mode === 'photo' ? (
                  <img src={fileUrl} alt="" className="max-h-32 rounded-xl object-contain" />
                ) : (
                  <><FileText size={36} className="text-violet-400" /><span className="text-xs font-bold text-slate-500 px-4 truncate max-w-full">{fileName}</span></>
                )
              ) : (
                <>
                  {mode === 'photo' ? <ImageIcon size={36} className="text-violet-300" /> : <FileUp size={36} className="text-violet-300" />}
                  <span className="font-bold text-slate-400 text-sm">{mode === 'photo' ? 'Take or choose a photo' : 'Choose a PDF file'}</span>
                </>
              )}
            </button>
            {fileUrl && !uploading && (
              <button onClick={() => fileRef.current?.click()} className="mt-2 text-xs font-bold text-violet-500 mx-auto block">Change file</button>
            )}
          </div>
        )}
      </div>

      {error && <p className="text-rose-500 font-bold text-sm mt-3 text-center">{error}</p>}

      <button
        disabled={!canGenerate || busy || uploading}
        onClick={generate}
        className="mt-5 w-full rounded-[22px] py-4 font-extrabold text-white text-lg flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-40"
        style={{ background: 'linear-gradient(150deg,#a855f7,#ec4899)', boxShadow: '0 10px 22px -8px rgba(168,85,247,.6)' }}
      >
        {busy ? <><Loader2 className="animate-spin" size={22} /> Thinking…</> : <><Sparkles size={22} /> Make it Fun!</>}
      </button>
      <p className="text-center text-[11px] text-slate-400 mt-2 font-semibold">The Smart Tutor reads it and builds the lesson for you.</p>
    </div>
  )
}

/* ─── viewer (explanation + vocab + quiz) ─────────────── */
function Viewer({ lesson, onBack }) {
  const [tab, setTab] = useState('learn')  // learn | quiz

  return (
    <div className="min-h-full px-4 pt-[env(safe-area-inset-top)] pb-28 max-w-md mx-auto">
      <button onClick={onBack} className="mt-3 flex items-center gap-1 text-slate-500 font-bold active:scale-95 transition">
        <ChevronLeft size={20} /> My Lessons
      </button>

      <div className="mt-3 flex items-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center text-3xl">{lesson.emoji || '📘'}</div>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold text-slate-700 leading-tight">{lesson.title}</h1>
          <p className="font-ar text-sm text-slate-400">{lesson.titleAr}</p>
        </div>
      </div>

      {/* tabs */}
      <div className="grid grid-cols-2 gap-2 mt-4 bg-white rounded-2xl p-1.5 soft-shadow">
        {[{ id: 'learn', icon: BookOpen, label: 'Learn' }, { id: 'quiz', icon: ListChecks, label: 'Quiz' }].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="rounded-xl py-2.5 flex items-center justify-center gap-1.5 font-extrabold transition"
            style={{ background: tab === t.id ? 'linear-gradient(150deg,#a855f7,#ec4899)' : 'transparent', color: tab === t.id ? '#fff' : '#94a3b8' }}
          >
            <t.icon size={18} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'learn' ? <Learn lesson={lesson} /> : <QuizBlock quiz={lesson.quiz} />}
    </div>
  )
}

function Learn({ lesson }) {
  return (
    <div className="mt-4 space-y-4">
      <div className="bg-white rounded-[22px] p-4 soft-shadow anim-float">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold tracking-wide text-violet-400">EXPLANATION</span>
          <button
            onClick={() => speak(lesson.explanation, 'en')}
            className="w-9 h-9 rounded-xl bg-violet-50 text-violet-500 flex items-center justify-center active:scale-90 transition"
          >
            <Volume2 size={18} />
          </button>
        </div>
        <p className="text-slate-700 font-semibold leading-relaxed text-[15px]">{lesson.explanation}</p>
        {lesson.explanationAr && (
          <p dir="rtl" className="font-ar text-slate-500 leading-relaxed mt-3 pt-3 border-t border-slate-100">{lesson.explanationAr}</p>
        )}
      </div>

      {lesson.vocab?.length > 0 && (
        <div className="bg-white rounded-[22px] p-4 soft-shadow anim-float" style={{ animationDelay: '.1s' }}>
          <span className="text-xs font-extrabold tracking-wide text-violet-400">WORDS TO LEARN</span>
          <div className="mt-3 space-y-2">
            {lesson.vocab.map((v, i) => (
              <div key={i} className="flex items-center gap-3 bg-violet-50/60 rounded-2xl p-3">
                <button
                  onClick={() => speak(v.word, 'en')}
                  className="w-10 h-10 rounded-xl bg-white text-violet-500 flex items-center justify-center shrink-0 active:scale-90 transition soft-shadow"
                >
                  <Volume2 size={18} />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-slate-700">{v.word}</div>
                  {v.meaning && <div dir="rtl" className="font-ar text-sm text-slate-400">{v.meaning}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function QuizBlock({ quiz }) {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  if (!quiz || quiz.length === 0) {
    return <div className="mt-6 text-center text-slate-400 font-bold">No quiz for this lesson.</div>
  }

  const q = quiz[idx]

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) { setScore((s) => s + 1); playTone('good') } else { playTone('bad') }
  }

  const next = () => {
    if (idx + 1 >= quiz.length) { setDone(true); playTone('good') }
    else { setIdx(idx + 1); setPicked(null) }
  }

  const restart = () => { setIdx(0); setPicked(null); setScore(0); setDone(false) }

  if (done) {
    const pct = Math.round((score / quiz.length) * 100)
    return (
      <div className="mt-6 bg-white rounded-[26px] p-6 soft-shadow text-center anim-pop">
        <div className="text-6xl mb-2 anim-bob">{pct >= 80 ? '🏆' : pct >= 50 ? '🎉' : '💪'}</div>
        <h2 className="text-2xl font-extrabold text-slate-700">{score} / {quiz.length}</h2>
        <p className="font-bold text-violet-500 mt-1">{pct >= 80 ? 'Amazing!' : pct >= 50 ? 'Well done!' : 'Keep trying!'}</p>
        <div className="flex justify-center gap-1 mt-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="text-3xl" style={{ filter: i < Math.ceil(pct / 34) ? 'none' : 'grayscale(1) opacity(.3)' }}>⭐</span>
          ))}
        </div>
        <button onClick={restart} className="mt-5 w-full rounded-2xl py-3 font-extrabold text-white" style={{ background: 'linear-gradient(150deg,#a855f7,#ec4899)' }}>
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-extrabold text-slate-400">Question {idx + 1} of {quiz.length}</span>
        <span className="text-xs font-extrabold text-violet-500">⭐ {score}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-4">
        <div className="h-full rounded-full transition-all" style={{ width: `${((idx) / quiz.length) * 100}%`, background: 'linear-gradient(90deg,#a855f7,#ec4899)' }} />
      </div>

      <div className="bg-white rounded-[22px] p-5 soft-shadow anim-pop">
        <div className="flex items-start gap-2">
          <p className="font-extrabold text-slate-700 text-lg leading-snug flex-1">{q.question}</p>
          <button onClick={() => speak(q.question, 'en')} className="w-9 h-9 rounded-xl bg-violet-50 text-violet-500 flex items-center justify-center shrink-0 active:scale-90 transition">
            <Volume2 size={17} />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {q.choices.map((c, i) => {
            const isAns = i === q.answer
            const isPicked = picked === i
            let style = 'bg-slate-50 text-slate-700'
            let icon = null
            if (picked !== null) {
              if (isAns) { style = 'bg-green-100 text-green-700 ring-2 ring-green-300'; icon = <CheckCircle2 size={20} className="text-green-500" /> }
              else if (isPicked) { style = 'bg-rose-100 text-rose-600 ring-2 ring-rose-300'; icon = <XCircle size={20} className="text-rose-500" /> }
              else style = 'bg-slate-50 text-slate-400'
            }
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={picked !== null}
                className={`w-full rounded-2xl px-4 py-3.5 font-bold text-left flex items-center justify-between transition active:scale-[0.98] ${style}`}
              >
                <span>{c}</span>
                {icon}
              </button>
            )
          })}
        </div>
      </div>

      {picked !== null && (
        <button onClick={next} className="mt-4 w-full rounded-2xl py-3.5 font-extrabold text-white text-lg active:scale-[0.98] transition" style={{ background: 'linear-gradient(150deg,#a855f7,#ec4899)' }}>
          {idx + 1 >= quiz.length ? 'See Results' : 'Next →'}
        </button>
      )}
    </div>
  )
}
