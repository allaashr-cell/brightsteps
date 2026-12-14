// Auto-generate kid-friendly quizzes from a lesson's cards.

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickDistinct(pool, count, excludeFn) {
  const candidates = shuffle(pool.filter(excludeFn))
  return candidates.slice(0, count)
}

// Returns an array of question objects:
// vocab: { kind:'pick', prompt, promptSub, speak, lang, options:[{label,emoji,key}], answerKey }
// math : { kind:'math', prompt, speak, options:[{label,key}], answerKey }
export function buildQuiz(lesson, max = 6) {
  const cards = lesson.cards
  if (!cards || cards.length < 2) return []
  const chosen = shuffle(cards).slice(0, Math.min(max, cards.length))

  if (lesson.type === 'math') {
    return chosen.map((c, i) => {
      const correct = c.answer
      const distract = new Set()
      let g = 0
      while (distract.size < 3 && g < 50) {
        g++
        const d = correct + (Math.floor(Math.random() * 7) - 3)
        if (d >= 0 && d !== correct) distract.add(d)
      }
      const opts = shuffle([correct, ...distract]).map((v) => ({ label: String(v), key: String(v) }))
      return {
        id: `${lesson.id}-q${i}`,
        kind: 'math',
        prompt: `${c.face} = ?`,
        speak: c.speak,
        emoji: c.emoji,
        options: opts,
        answerKey: String(correct),
      }
    })
  }

  // quran — show an ayah, ask for its meaning (options = meanings)
  if (lesson.type === 'quran') {
    return chosen.map((c, i) => {
      const others = pickDistinct(cards, 3, (o) => o.sub !== c.sub)
      const opts = shuffle([c, ...others]).map((o) => ({ label: o.sub, key: o.sub }))
      return {
        id: `${lesson.id}-q${i}`,
        kind: 'quran',
        prompt: c.face,
        promptSub: 'ما معنى هذه الآية؟',
        speak: c.speak,
        lang: 'ar',
        surah: lesson.surah,
        ayah: c.ayah,
        bigPrompt: true,
        options: opts,
        answerKey: c.sub,
      }
    })
  }

  // vocab — alternate between "hear/see emoji -> pick word" and "see word -> pick emoji"
  return chosen.map((c, i) => {
    const askEmoji = i % 2 === 1 && cards.length >= 4
    const others = pickDistinct(cards, 3, (o) => o.face !== c.face)
    if (askEmoji) {
      const opts = shuffle([c, ...others]).map((o) => ({ label: o.emoji, sub: o.face, key: o.face }))
      return {
        id: `${lesson.id}-q${i}`,
        kind: 'pick',
        prompt: c.face,
        promptSub: c.sub,
        speak: c.speak,
        lang: c.lang,
        bigPrompt: true,
        options: opts,
        answerKey: c.face,
      }
    }
    const opts = shuffle([c, ...others]).map((o) => ({ label: o.face, sub: o.emoji, key: o.face }))
    return {
      id: `${lesson.id}-q${i}`,
      kind: 'pick',
      prompt: c.emoji,
      promptSub: 'Which one is it?',
      speak: c.speak,
      lang: c.lang,
      emojiPrompt: true,
      options: opts,
      answerKey: c.face,
    }
  })
}
