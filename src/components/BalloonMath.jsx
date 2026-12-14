import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { playTone, speak } from '../../speech'

const COLORS = ['#ff6b9d', '#feca57', '#48dbfb', '#1dd1a1', '#a855f7', '#ff9f43']

function makeQuestion() {
  const op = Math.random() < 0.55 ? '+' : '-'
  let a = Math.floor(Math.random() * 9) + 1
  let b = Math.floor(Math.random() * 9) + 1
  if (op === '-' && b > a) [a, b] = [b, a]
  const answer = op === '+' ? a + b : a - b
  // build 4 unique options
  const opts = new Set([answer])
  while (opts.size < 4) {
    const d = answer + (Math.floor(Math.random() * 7) - 3)
    if (d >= 0) opts.add(d)
  }
  return {
    text: `${a} ${op} ${b}`,
    answer,
    options: [...opts].sort(() => Math.random() - 0.5),
  }
}

export default function BalloonMath({ onWin }) {
  const [q, setQ] = useState(makeQuestion)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [flash, setFlash] = useState(null) // value tapped
  const [over, setOver] = useState(false)
  const awarded = useRef(false)

  useEffect(() => {
    if (score >= 5 && !awarded.current) {
      awarded.current = true
      onWin?.(25)
    }
  }, [score]) // eslint-disable-line

  const tap = (val) => {
    if (over || flash !== null) return
    setFlash(val)
    if (val === q.answer) {
      playTone('good')
      setTimeout(() => {
        setScore((s) => s + 1)
        setFlash(null)
        setQ(makeQuestion())
      }, 450)
    } else {
      playTone('bad')
      setTimeout(() => {
        setLives((l) => {
          const nl = l - 1
          if (nl <= 0) setOver(true)
          return nl
        })
        setFlash(null)
        if (lives - 1 > 0) setQ(makeQuestion())
      }, 600)
    }
  }

  const restart = () => {
    awarded.current = false
    setScore(0); setLives(3); setOver(false); setFlash(null); setQ(makeQuestion())
  }

  if (over) {
    return (
      <div className="flex flex-col items-center pt-6 anim-pop">
        <div className="text-5xl">{score >= 5 ? '🏆' : '🎈'}</div>
        <div className="font-extrabold text-slate-700 text-xl mt-2">Game Over</div>
        <div className="text-slate-500 font-bold">You popped {score} correct balloons!</div>
        {score >= 5 && <div className="text-orange-500 font-extrabold mt-1">+25 points 🌟</div>}
        <button onClick={restart} className="mt-4 bg-blue-500 text-white rounded-full px-7 py-2.5 font-extrabold active:scale-95 card-shadow">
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
        <span className="bg-white rounded-full px-4 py-1 font-extrabold text-emerald-500 text-sm soft-shadow">⭐ {score}/5</span>
      </div>

      <button
        onClick={() => speak(q.text.replace('+', 'plus').replace('-', 'minus'))}
        className="bg-white rounded-3xl px-8 py-5 card-shadow active:scale-95 mb-1"
      >
        <span className="text-5xl font-extrabold text-slate-700">{q.text} = ?</span>
      </button>
      <p className="text-slate-400 text-xs font-semibold mb-4">tap to hear it 🔊</p>

      <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
        {q.options.map((val, i) => {
          const isFlash = flash === val
          const correct = val === q.answer
          return (
            <button
              key={i}
              onClick={() => tap(val)}
              className="relative aspect-[4/5] rounded-[40px_40px_42px_42px/46px_46px_50px_50px] flex items-center justify-center active:scale-95 transition-transform card-shadow anim-bob"
              style={{
                background: isFlash
                  ? (correct ? 'linear-gradient(150deg,#34d399,#10b981)' : 'linear-gradient(150deg,#f87171,#ef4444)')
                  : `linear-gradient(150deg, ${COLORS[i % COLORS.length]}cc, ${COLORS[i % COLORS.length]})`,
                animationDelay: `${i * 0.2}s`,
              }}
            >
              <span className="text-white text-4xl font-extrabold drop-shadow">{val}</span>
              <span className="absolute -bottom-2 w-1.5 h-4 bg-slate-300/60 rounded-full" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
