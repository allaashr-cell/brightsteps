import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { db } from '../lib/db'
import { LESSONS, SUBJECTS } from '../data/curriculum'

const ProgressContext = createContext(null)
const DOC_ID = 'g1-progress'
const LOCAL_KEY = 'brightsteps:progress:v1'

const DEFAULT = {
  name: '',
  avatar: '🦄',
  points: 0,
  lessons: {},   // lessonId -> { stars, score }
  quizzes: {},   // lessonId -> bestPercent
  certificates: [], // subjectId list
  lastDaily: null,
}

function readLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : null
  } catch {
    return null
  }
}

function writeLocal(next) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(next)) } catch { /* private mode / blocked storage */ }
}

function normalize(record) {
  if (!record) return null
  const { id: _id, ...rest } = record
  return { ...DEFAULT, ...rest }
}

export function ProgressProvider({ children }) {
  const [data, setData] = useState(DEFAULT)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const local = readLocal()
      if (alive && local) {
        setData(local)
        setLoaded(true)
        return
      }
      try {
        const rec = await db.get('learner', DOC_ID)
        if (alive && rec && !local) {
          const next = normalize(rec)
          setData(next)
          writeLocal(next)
        }
      } catch { /* guest / offline — keep local progress */ }
      if (alive) setLoaded(true)
    })()
    return () => { alive = false }
  }, [])

  const persist = useCallback(async (next) => {
    setData(next)
    writeLocal(next)
    try { await db.upsert('learner', next, DOC_ID) } catch { /* ignore */ }
  }, [])

  const completeLesson = useCallback((lessonId, stars) => {
    setData((prev) => {
      const prevStars = prev.lessons[lessonId]?.stars || 0
      const bestStars = Math.max(prevStars, stars)
      const gained = (bestStars - prevStars) * 10 + (prevStars === 0 ? 20 : 0)
      const next = {
        ...prev,
        points: prev.points + Math.max(gained, prevStars === 0 ? 20 : 0),
        lessons: { ...prev.lessons, [lessonId]: { stars: bestStars } },
      }
      writeLocal(next)
      db.upsert('learner', next, DOC_ID).catch(() => {})
      return next
    })
  }, [])

  const recordQuiz = useCallback((lessonId, percent, subjectId) => {
    setData((prev) => {
      const prevBest = prev.quizzes[lessonId] || 0
      const best = Math.max(prevBest, percent)
      const stars = percent >= 90 ? 3 : percent >= 60 ? 2 : 1
      const prevStars = prev.lessons[lessonId]?.stars || 0
      const bestStars = Math.max(prevStars, stars)
      const newPoints = prev.points + Math.round(percent / 10) + (prevBest === 0 ? 15 : 0)

      const certs = [...prev.certificates]
      const subjLessons = LESSONS[subjectId] || []
      const updatedLessons = { ...prev.lessons, [lessonId]: { stars: bestStars } }
      const allDone = subjLessons.length > 0 && subjLessons.every((l) => (updatedLessons[l.id]?.stars || 0) > 0)
      if (allDone && !certs.includes(subjectId)) certs.push(subjectId)

      const next = {
        ...prev,
        points: newPoints,
        quizzes: { ...prev.quizzes, [lessonId]: best },
        lessons: updatedLessons,
        certificates: certs,
      }
      writeLocal(next)
      db.upsert('learner', next, DOC_ID).catch(() => {})
      return next
    })
  }, [])

  const setProfile = useCallback((name, avatar) => {
    setData((prev) => {
      const next = { ...prev, name, avatar }
      writeLocal(next)
      db.upsert('learner', next, DOC_ID).catch(() => {})
      return next
    })
  }, [])

  const addPoints = useCallback((amount) => {
    setData((prev) => {
      const next = { ...prev, points: prev.points + Math.max(0, Math.round(amount)) }
      writeLocal(next)
      db.upsert('learner', next, DOC_ID).catch(() => {})
      return next
    })
  }, [])

  const markDaily = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10)
    setData((prev) => {
      if (prev.lastDaily === today) return prev
      const next = { ...prev, lastDaily: today, points: prev.points + 25 }
      writeLocal(next)
      db.upsert('learner', next, DOC_ID).catch(() => {})
      return next
    })
  }, [])

  const value = {
    data, loaded, persist, completeLesson, recordQuiz, setProfile, markDaily, addPoints,
    subjectCompleted: (subjectId) => {
      const ls = LESSONS[subjectId] || []
      return ls.filter((l) => (data.lessons[l.id]?.stars || 0) > 0).length
    },
    totalStars: () => Object.values(data.lessons).reduce((s, l) => s + (l.stars || 0), 0),
    overallPercent: () => {
      const all = SUBJECTS.reduce((n, s) => n + (LESSONS[s.id]?.length || 0), 0)
      const done = SUBJECTS.reduce((n, s) =>
        n + (LESSONS[s.id] || []).filter((l) => (data.lessons[l.id]?.stars || 0) > 0).length, 0)
      return all ? Math.round((done / all) * 100) : 0
    },
  }

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
