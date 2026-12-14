import { useEffect, useRef, useState } from 'react'
import { playTone, speak } from '../../speech'

const ANIMALS = [
  { e: '🐮', n: 'Cow', sound: 'moo' },
  { e: '🐱', n: 'Cat', sound: 'meow' },
  { e: '🐶', n: 'Dog', sound: 'woof' },
  { e: '🐤', n: 'Chick', sound: 'cheep' },
  { e: '🦁', n: 'Lion', sound: 'roar' },
  { e: '🐸', n: 'Frog', sound: 'ribbit' },
  { e: '🐷', n: 'Pig', sound: 'oink' },
  { e: '🐑', n: 'Sheep', sound: 'baa' },
]

const ROUNDS = 6

function pick(arr, n) {
  const a = [...arr].sort(() => Math.random() - 0.5)
  return a.slice(0, n)
}

export default function SoundMatch({ onWin }) {
  const [target, setTarget] = useState(null)
  const [options, setOptions] = useState([])
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState(false)
  const awarded = useRef(false)

  const newRound = () => {
    const t = ANIMALS[Math.floor(Math.random() * ANIMALS.length)]
    const others = pick(ANIMALS.filter((a) => a.n !== t.n), 3)
    setTarget(t)
    setOptions(pick([t, ...others], 4))
    setPicked(null)
    speak(t.sound, 'en')
  }

  useEffect(() => { newRound() }, []) // eslint-disable-line

  useEffect(() => {
    if (done && !awarded.current) {
      awarded.current = true
      if (score >= 5) onWin?.(25)
    }
  }, [done]) // eslint-disable-line

  const choose = (a) => {
    if (picked != null || done) return
    setPicked(a.n)
    if (a.n === target.n) { setScore((x) => x + 1); playTone('good'); speak(a.n, 'en') }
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
        <div className="text-6xl">{score >= 5 ? '🏆' : '🐾'}</div>
        <div className="font-extrabold text-slate-700 text-xl mt-2">Well listened!</div>
        <div className="text-slate-500 font-bold">You got {score}/{ROUNDS}</div>
        {score >= 5 && <div className="text-orange-500 font-extrabold mt-1">+25 points 🌟</div>}
        <button onClick={restart} className="mt-4 bg-emerald-500 text-white rounded-full px-7 py-2.5 font-extrabold active:scale-95 card-shadow">
          Play again
        </button>
      </div>
    )
  }

  if (!target) return null

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-between w-full max-w-xs mb-2">
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-emerald-500 text-sm soft-shadow">⭐ {score}</span>
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-slate-500 text-sm soft-shadow">Round {round + 1}/{ROUNDS}</span>
      </div>

      <button
        onClick={() => speak(target.sound, 'en')}
        className="bg-gradient-to-br from-emerald-500 to-green-400 rounded-3xl px-9 py-4 card-shadow active:scale-95 mb-1 flex items-center justify-center gap-2 text-white"
      >
        <span className="text-3xl">🔊</span>
        <span className="font-extrabold text-lg">Who says this sound?</span>
      </button>
      <p className="text-slate-400 text-xs font-semibold mb-4">Tap the animal!</p>

      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {options.map((a, i) => {
          let cls = 'bg-white'
          if (picked != null) {
            if (a.n === target.n) cls = 'bg-green-500'
            else if (picked === a.n) cls = 'bg-red-400'
            else cls = 'bg-white opacity-40'
          }
          return (
            <button
              key={i}
              onClick={() => choose(a)}
              disabled={picked != null}
              className={`anim-pop aspect-square rounded-3xl card-shadow flex items-center justify-center text-6xl active:scale-95 transition ${cls}`}
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              {a.e}
            </button>
          )
        })}
      </div>
    </div>
  )
}
