import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Check, Volume2 } from 'lucide-react'
import { useProgress } from '../hooks/useProgress'
import { speak } from '../speech'

const AVATARS = ['🦄','🐱','🐶','🦁','🐰','🐼','🦊','🐸','🐧','🐯','🐨','🐥','🦋','🐢','🦉','🐝']

export default function Profile() {
  const nav = useNavigate()
  const { data, setProfile, totalStars } = useProgress()
  const [name, setName] = useState(data.name || '')
  const [avatar, setAvatar] = useState(data.avatar || '🦄')
  const [saved, setSaved] = useState(false)

  const save = () => {
    setProfile(name.trim(), avatar)
    setSaved(true)
    setTimeout(() => setSaved(false), 1600)
  }

  return (
    <div className="min-h-full pb-28">
      <div className="pt-[env(safe-area-inset-top)] px-4 pb-8 rounded-b-[34px] relative overflow-hidden bg-gradient-to-br from-violet-400 to-purple-600">
        <span className="absolute right-4 top-8 text-6xl opacity-25">⭐</span>
        <div className="pt-3 flex items-center gap-2">
          <button onClick={() => nav('/')} className="w-10 h-10 rounded-full bg-white/25 flex items-center justify-center text-white active:scale-90 transition">
            <ChevronLeft size={24} />
          </button>
        </div>
        <div className="flex flex-col items-center mt-2">
          <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-6xl card-shadow anim-bob">{avatar}</div>
          <h1 className="text-white text-2xl font-extrabold mt-3">{data.name || 'Little Learner'}</h1>
          <div className="flex gap-2 mt-1 text-white/90 text-sm font-bold">
            <span>💎 {data.points} pts</span>·<span>⭐ {totalStars()} stars</span>
          </div>
        </div>
      </div>

      <div className="px-4 max-w-md mx-auto mt-6">
        <label className="text-sm font-extrabold text-slate-600">Your Name · اسمك</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Type your name…"
          maxLength={20}
          className="w-full mt-2 bg-white rounded-2xl px-4 py-3.5 text-lg font-bold text-slate-700 soft-shadow outline-none focus:ring-2 focus:ring-violet-300"
        />

        <label className="block text-sm font-extrabold text-slate-600 mt-6 mb-2">Pick Your Buddy · اختر صورتك</label>
        <div className="grid grid-cols-4 gap-3">
          {AVATARS.map((a) => (
            <button key={a} onClick={() => { setAvatar(a); speak('hello', 'en') }}
              className={`aspect-square rounded-2xl flex items-center justify-center text-3xl transition active:scale-90 ${avatar === a ? 'bg-violet-500 ring-4 ring-violet-200' : 'bg-white soft-shadow'}`}>
              {a}
            </button>
          ))}
        </div>

        <button onClick={save}
          className="w-full mt-7 rounded-2xl py-4 font-extrabold text-white flex items-center justify-center gap-2 active:scale-95 transition bg-gradient-to-r from-violet-500 to-purple-600">
          {saved ? <><Check size={20} /> Saved!</> : 'Save Profile'}
        </button>

        <div className="mt-6 bg-white rounded-2xl p-4 soft-shadow flex items-start gap-3">
          <Volume2 className="text-violet-500 shrink-0 mt-0.5" size={20} />
          <p className="text-xs text-slate-500 leading-relaxed">
            Tip for parents: tap the <b>Listen</b> button on any card to hear words read aloud in English or Arabic. Progress, stars and badges are saved automatically.
            <br />
            <span className="font-ar">نصيحة لأولياء الأمور: اضغط زر الاستماع لسماع نطق الكلمات. يتم حفظ التقدم تلقائيًا.</span>
          </p>
        </div>
      </div>
    </div>
  )
}
