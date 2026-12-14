import { useEffect, useRef, useState } from 'react'
import { playTone, speak } from '../../speech'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const HOLES = 6

function pick(arr, n) {
  const a = [...arr].sort(() => Math.random() - 0.5)
  return a.slice(0, n)
}

export default function LetterHunt({ onWin }) {
  const [target, setTarget] = useState('A')
  const [moles, setMoles] = useState(Array(HOLES).fill(null)) // letter or null per hole
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(30)
  const [over, setOver] = useState(false)
  const awarded = useRef(false)
  const tickRef = useRef(null)
  const popRef = useRef(null)

  const newRound = () => {
    const t = LETTERS[Math.floor(Math.random() * LETTERS.length)]
    setTarget(t)
    speak(t)
    const others = pick(LETTERS.filter((l) => l !== t), HOLES - 1)
    const slots = Array(HOLES).fill(null)
    const positions = pick([...Array(HOLES).keys()], 1 + Math.floor(Math.random() * 2))
    // place target in one slot, fill some others
    const letters = [t, ...others]
    const used = pick([...Array(HOLES).keys()], 4)
    used.forEach((slot, i) => { slots[slot] = letters[i % letters.length] })
    if (!used.includes(positions[0])) slots[positions[0]] = t
    if (!slots.includes(t)) slots[used[0]] = t
    setMoles(slots)
  }

  useEffect(() => {
    newRound()
    popRef.current = setInterval(newRound, 2200)
    tickRef.current = setInterval(() => {
      setTime((tm) => {
        if (tm <= 1) {
          clearInterval(tickRef.current)
          clearInterval(popRef.current)
          setOver(true)
          return 0
        }
        return tm - 1
      })
    }, 1000)
    return () => { clearInterval(tickRef.current); clearInterval(popRef.current) }
  }, []) // eslint-disable-line

  useEffect(() => {
    if (over && score >= 5 && !awarded.current) {
      awarded.current = true
      onWin?.(25)
    }
  }, [over, score]) // eslint-disable-line

  const tap = (i) => {
    if (over) return
    if (moles[i] === target) {
      playTone('good')
      setScore((s) => s + 1)
      newRound()
    } else if (moles[i]) {
      playTone('bad')
    }
  }

  const restart = () => {
    awarded.current = false
    setScore(0); setTime(30); setOver(false)
    newRound()
    clearInterval(popRef.current); clearInterval(tickRef.current)
    popRef.current = setInterval(newRound, 2200)
    tickRef.current = setInterval(() => {
      setTime((tm) => {
        if (tm <= 1) { clearInterval(tickRef.current); clearInterval(popRef.current); setOver(true); return 0 }
        return tm - 1
      })
    }, 1000)
  }

  if (over) {
    return (
      <div className="flex flex-col items-center pt-6 anim-pop">
        <div className="text-5xl">{score >= 5 ? '🏆' : '🦔'}</div>
        <div className="font-extrabold text-slate-700 text-xl mt-2">Time's up!</div>
        <div className="text-slate-500 font-bold">You found {score} letters!</div>
        {score >= 5 && <div className="text-orange-500 font-extrabold mt-1">+25 points 🌟</div>}
        <button onClick={restart} className="mt-4 bg-emerald-500 text-white rounded-full px-7 py-2.5 font-extrabold active:scale-95 card-shadow">
          Play again
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-between w-full max-w-xs mb-2">
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-emerald-500 text-sm soft-shadow">⭐ {score}</span>
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-rose-500 text-sm soft-shadow">⏱ {time}s</span>
      </div>

      <button
        onClick={() => speak(target)}
        className="bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-3xl px-8 py-3 card-shadow active:scale-95 mb-1 flex items-center gap-2"
      >
        <span className="text-white font-bold text-sm">Tap letter</span>
        <span className="text-white text-4xl font-extrabold">{target}</span>
        <span className="text-2xl">🔊</span>
      </button>
      <p className="text-slate-400 text-xs font-semibold mb-4">find it in the holes!</p>

      <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
        {moles.map((letter, i) => (
          <button
            key={i}
            onClick={() => tap(i)}
            className="aspect-square rounded-full flex items-center justify-center active:scale-90 transition-transform overflow-hidden"
            style={{ background: 'radial-gradient(circle at 50% 35%, #8b5e34, #5c3d1f)' }}
          >
            {letter ? (
              <span className="anim-pop w-[78%] h-[78%] rounded-full bg-gradient-to-br from-amber-200 to-amber-400 flex items-center justify-center text-3xl font-extrabold text-amber-800 card-shadow">
                {letter}
              </span>
            ) : (
              <span className="w-[60%] h-[40%] rounded-full bg-black/30 mt-4" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
