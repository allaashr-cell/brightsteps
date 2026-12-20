import { useEffect, useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { playTone, speak } from '../../speech'

const POOL = ['🐶', '🐱', '🦊', '🐰', '🐸', '🐵', '🦁', '🐼']

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildDeck() {
  const picks = shuffle(POOL).slice(0, 6)
  return shuffle([...picks, ...picks]).map((emoji, i) => ({ id: i, emoji }))
}

export default function MemoryMatch({ onWin }) {
  const [deck, setDeck] = useState(buildDeck)
  const [flipped, setFlipped] = useState([]) // indexes currently face-up (max 2)
  const [matched, setMatched] = useState([]) // matched emoji ids
  const [moves, setMoves] = useState(0)
  const [busy, setBusy] = useState(false)

  const won = matched.length === deck.length && deck.length > 0

  useEffect(() => {
    if (won) {
      playTone('good')
      onWin?.(30)
    }
  }, [won]) // eslint-disable-line

  const flip = (idx) => {
    if (busy || flipped.includes(idx) || matched.includes(idx)) return
    const next = [...flipped, idx]
    setFlipped(next)
    if (next.length === 2) {
      setMoves((m) => m + 1)
      setBusy(true)
      const [a, b] = next
      if (deck[a].emoji === deck[b].emoji) {
        playTone('good')
        setTimeout(() => {
          setMatched((m) => [...m, a, b])
          setFlipped([])
          setBusy(false)
        }, 500)
      } else {
        setTimeout(() => {
          setFlipped([])
          setBusy(false)
        }, 800)
      }
    } else {
      playTone('good')
    }
  }

  const reset = () => {
    setDeck(buildDeck())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setBusy(false)
  }

  return (
    <div className="flex flex-col items-center">
      <p className="text-slate-500 font-semibold text-sm mb-1">Find the matching pairs! 🃏</p>
      <p className="font-ar text-slate-400 text-xs mb-3">طابِق البطاقات المتشابهة</p>

      <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
        {deck.map((card, idx) => {
          const isUp = flipped.includes(idx) || matched.includes(idx)
          const isMatched = matched.includes(idx)
          return (
            <button
              key={card.id}
              onClick={() => flip(idx)}
              className="aspect-square rounded-2xl flex items-center justify-center text-4xl transition-all active:scale-95 card-shadow"
              style={{
                background: isUp
                  ? isMatched
                    ? 'linear-gradient(150deg,#d1fae5,#6ee7b7)'
                    : '#ffffff'
                  : 'linear-gradient(150deg,#60a5fa,#3b82f6)',
                transform: isUp ? 'rotateY(0deg)' : 'rotateY(0deg)',
                opacity: isMatched ? 0.85 : 1,
              }}
            >
              {isUp ? card.emoji : <span className="text-white/90 text-3xl">❓</span>}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="bg-white rounded-full px-4 py-1.5 font-extrabold text-slate-600 text-sm soft-shadow">
          Moves: {moves}
        </span>
        <button
          onClick={reset}
          className="bg-white rounded-full px-4 py-1.5 font-bold text-blue-500 text-sm soft-shadow active:scale-95 flex items-center gap-1.5"
        >
          <RotateCcw size={15} /> New
        </button>
      </div>

      {won && (
        <div className="mt-4 anim-pop bg-gradient-to-br from-amber-300 to-orange-400 rounded-3xl px-6 py-4 text-center card-shadow">
          <div className="text-4xl">🎉</div>
          <div className="text-white font-extrabold text-lg">You did it!</div>
          <div className="text-white/90 text-sm font-bold">+30 points</div>
          <button
            onClick={() => { speak('Play again'); reset() }}
            className="mt-2 bg-white rounded-full px-5 py-1.5 font-extrabold text-orange-500 text-sm active:scale-95"
          >
            Play again
          </button>
        </div>
      )}
    </div>
  )
}
