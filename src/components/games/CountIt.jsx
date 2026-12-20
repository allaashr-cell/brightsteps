import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { playTone, speak } from '../../speech'

const CRITTERS = ['🐥', '🐠', '🦋', '🐞', '🌸', '⭐', '🍎', '🐢', '🐝', '🎈']

function makeRound() {
  const count = Math.floor(Math.random() * 8) + 2 // 2..9
  const critter = CRITTERS[Math.floor(Math.random() * CRITTERS.length)]
  const opts = new Set([count])
  while (opts.size < 4) {
    const d = count + (Math.floor(Math.random() * 5) - 2)
    if (d >= 1 && d <= 10) opts.add(d)
  }
  return { count, critter, options: [...opts].sort(() => Math.random() - 0.5) }
}

export default function CountIt({ onWin }) {
  const [round, setRound] = useState(makeRound)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [flash, setFlash] = useState(null)
  const [over, setOver] = useState(false)
  const awarded = useRef(false)

  useEffect(() => {
    if (score >= 5 && !awarded.current) { awarded.current = true; onWin?.(25) }
  }, [score]) // eslint-disable-line

  const tap = (val) => {
    if (over || flash !== null) return
    setFlash(val)
    if (val === round.count) {
      playTone('good')
      speak(String(round.count))
      setTimeout(() => { setScore((s) => s + 1); setFlash(null); setRound(makeRound()) }, 550)
    } else {
      playTone('bad')
      setTimeout(() => {
        setLives((l) => { const nl = l - 1; if (nl <= 0) setOver(true); return nl })
        setFlash(null)
        if (lives - 1 > 0) setRound(makeRound())
      }, 600)
    }
  }

  const restart = () => { awarded.current = false; setScore(0); setLives(3); setOver(false); setFlash(null); setRound(makeRound()) }

  if (over) {
    return (
      <div className="flex flex-col items-center pt-6 anim-pop">
        <div className="text-5xl">{score >= 5 ? '🏆' : '🔢'}</div>
        <div className="font-extrabold text-slate-700 text-xl mt-2">Game Over</div>
        <div className="text-slate-500 font-bold">You counted {score} correct!</div>
        {score >= 5 && <div className="text-orange-500 font-extrabold mt-1">+25 points 🌟</div>}
        <button onClick={restart} className="mt-4 bg-amber-500 text-white rounded-full px-7 py-2.5 font-extrabold active:scale-95 card-shadow">
          Play again
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center justify-between w-full max-w-xs mb-3">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <Heart key={i} size={22} fill={i < lives ? '#ff6b9d' : '#e2e8f0'} strokeWidth={0} />
          ))}
        </div>
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-amber-500 text-sm soft-shadow">⭐ {score}/5</span>
      </div>

      <p className="text-slate-500 font-bold text-sm mb-1">How many do you see?</p>
      <p className="font-ar text-slate-400 text-xs mb-3">كم العدد؟</p>

      <div className="bg-white rounded-3xl p-4 card-shadow w-full max-w-xs min-h-[150px] flex flex-wrap items-center justify-center gap-1.5">
        {Array.from({ length: round.count }).map((_, i) => (
          <span key={i} className="text-4xl anim-pop" style={{ animationDelay: `${i * 0.06}s` }}>{round.critter}</span>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2.5 w-full max-w-xs mt-4">
        {round.options.map((val, i) => {
          const isFlash = flash === val
          const correct = val === round.count
          return (
            <button
              key={i}
              onClick={() => tap(val)}
              className="aspect-square rounded-2xl flex items-center justify-center text-3xl font-extrabold text-white active:scale-90 transition-transform card-shadow"
              style={{
                background: isFlash
                  ? (correct ? 'linear-gradient(150deg,#34d399,#10b981)' : 'linear-gradient(150deg,#f87171,#ef4444)')
                  : 'linear-gradient(150deg,#60a5fa,#3b82f6)',
              }}
            >
              {val}
            </button>
          )
        })}
      </div>
    </div>
  )
}
