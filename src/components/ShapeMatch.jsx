import { useEffect, useRef, useState } from 'react'
import { playTone, speak } from '../../speech'

const SHAPES = [
  { e: '⭕', n: 'Circle', ar: 'دائرة' },
  { e: '🟦', n: 'Square', ar: 'مربع' },
  { e: '🔺', n: 'Triangle', ar: 'مثلث' },
  { e: '⭐', n: 'Star', ar: 'نجمة' },
  { e: '❤️', n: 'Heart', ar: 'قلب' },
  { e: '🔷', n: 'Diamond', ar: 'معين' },
  { e: '🌙', n: 'Moon', ar: 'قمر' },
  { e: '🥚', n: 'Oval', ar: 'بيضاوي' },
]

const ROUNDS = 6

function pick(arr, n) {
  const a = [...arr].sort(() => Math.random() - 0.5)
  return a.slice(0, n)
}

export default function ShapeMatch({ onWin }) {
  const [target, setTarget] = useState(null)
  const [options, setOptions] = useState([])
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState(false)
  const awarded = useRef(false)

  const newRound = () => {
    const t = SHAPES[Math.floor(Math.random() * SHAPES.length)]
    const others = pick(SHAPES.filter((s) => s.n !== t.n), 3)
    setTarget(t)
    setOptions(pick([t, ...others], 4))
    setPicked(null)
  }

  useEffect(() => { newRound() }, []) // eslint-disable-line
  useEffect(() => { if (target) speak(target.n, 'en') }, [target])

  useEffect(() => {
    if (done && !awarded.current) {
      awarded.current = true
      if (score >= 5) onWin?.(25)
    }
  }, [done]) // eslint-disable-line

  const choose = (s) => {
    if (picked != null || done) return
    setPicked(s.n)
    if (s.n === target.n) { setScore((x) => x + 1); playTone('good') }
    else playTone('bad')
    setTimeout(() => {
      if (round + 1 >= ROUNDS) setDone(true)
      else { setRound((r) => r + 1); newRound() }
    }, 850)
  }

  const restart = () => {
    awarded.current = false
    setScore(0); setRound(0); setDone(false)
    newRound()
  }

  if (done) {
    return (
      <div className="flex flex-col items-center pt-6 anim-pop text-center">
        <div className="text-6xl">{score >= 5 ? '🏆' : '⭐'}</div>
        <div className="font-extrabold text-slate-700 text-xl mt-2">Great job!</div>
        <div className="text-slate-500 font-bold">You got {score}/{ROUNDS}</div>
        {score >= 5 && <div className="text-orange-500 font-extrabold mt-1">+25 points 🌟</div>}
        <button onClick={restart} className="mt-4 bg-blue-500 text-white rounded-full px-7 py-2.5 font-extrabold active:scale-95 card-shadow">
          Play again
        </button>
      </div>
    )
  }

  if (!target) return null

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-between w-full max-w-xs mb-2">
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-blue-500 text-sm soft-shadow">⭐ {score}</span>
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-slate-500 text-sm soft-shadow">Round {round + 1}/{ROUNDS}</span>
      </div>

      <div className="bg-gradient-to-br from-blue-500 to-cyan-400 rounded-3xl px-8 py-4 card-shadow mb-1 flex flex-col items-center">
        <span className="text-6xl anim-bob leading-none">{target.e}</span>
        <span className="text-white font-extrabold text-lg mt-1">{target.n}</span>
        <span className="font-ar text-white/85 text-xs">{target.ar}</span>
        <button onClick={() => speak(target.n, 'en')} className="mt-1 text-white/90 text-sm font-bold active:scale-95">🔊 Listen</button>
      </div>
      <p className="text-slate-400 text-xs font-semibold mb-4">Tap the same shape!</p>

      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {options.map((s, i) => {
          let cls = 'bg-white'
          if (picked != null) {
            if (s.n === target.n) cls = 'bg-green-500'
            else if (picked === s.n) cls = 'bg-red-400'
            else cls = 'bg-white opacity-40'
          }
          return (
            <button
              key={i}
              onClick={() => choose(s)}
              disabled={picked != null}
              className={`anim-pop aspect-square rounded-3xl card-shadow flex items-center justify-center active:scale-95 transition ${cls}`}
              style={{ animationDelay: `${i * 0.06}s`, fontSize: '3.5rem' }}
            >
              {s.e}
            </button>
          )
        })}
      </div>
    </div>
  )
}
