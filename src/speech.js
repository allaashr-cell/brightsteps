// Lightweight, free pronunciation using the device's built-in speech engine.
// No credits used. Falls back silently if unsupported.

let voicesLoaded = false
let cachedVoices = []
let speechTimer = null
let speechToken = 0

function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  cachedVoices = window.speechSynthesis.getVoices() || []
  voicesLoaded = cachedVoices.length > 0
  return cachedVoices
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices()
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
}

function pickVoice(lang) {
  const voices = voicesLoaded ? cachedVoices : loadVoices()
  const want = lang === 'ar' ? 'ar' : 'en'
  return voices.find((v) => v.lang?.toLowerCase().startsWith(want)) || null
}

function localeFor(lang, voice) {
  if (voice?.lang) return voice.lang
  return lang === 'ar' ? 'ar-SA' : 'en-US'
}

function createUtterance(value, lang, voice) {
  const u = new SpeechSynthesisUtterance(value)
  u.lang = localeFor(lang, voice)
  if (voice) u.voice = voice
  u.rate = lang === 'ar' ? 0.78 : 0.82
  u.pitch = 1.12
  u.volume = 1
  return u
}

export function speak(text, lang = 'en') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false
  const value = String(text ?? '').trim()
  if (!value) return false

  const token = ++speechToken
  clearTimeout(speechTimer)

  try {
    const synth = window.speechSynthesis
    synth.cancel()
    try { synth.resume() } catch { /* some browsers do not expose resume */ }
    // voiceschanged is asynchronous on Android and Safari. Waiting briefly lets
    // the browser expose an Arabic voice before we create the utterance.
    speechTimer = window.setTimeout(() => {
      if (token !== speechToken) return
      try {
        const voice = pickVoice(lang)
        const u = createUtterance(value, lang, voice)
        let retried = false
        u.onerror = () => {
          if (token !== speechToken || retried) return
          retried = true
          try {
            // Retry with the generic locale. This fixes engines that reject a
            // regional Arabic locale such as ar-SA while supporting ar.
            const retry = createUtterance(value, lang, null)
            retry.lang = lang === 'ar' ? 'ar' : 'en-US'
            synth.cancel()
            synth.resume?.()
            synth.speak(retry)
          } catch { /* unsupported or blocked speech engine */ }
        }
        synth.speak(u)
      } catch { /* unsupported or blocked speech engine */ }
    }, lang === 'ar' ? 180 : 60)
    return true
  } catch {
    return false
  }
}

export function stopSpeaking() {
  speechToken++
  clearTimeout(speechTimer)
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try { window.speechSynthesis.cancel() } catch { /* noop */ }
  }
}

// short positive chime / buzz via WebAudio (no assets, no credits)
let actx = null
function ctx() {
  if (typeof window === 'undefined') return null
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    actx = new AC()
  }
  return actx
}

export function playTone(kind = 'good') {
  const c = ctx()
  if (!c) return
  if (c.state === 'suspended') c.resume()
  const now = c.currentTime
  const notes = kind === 'good' ? [523, 659, 784] : [330, 247]
  notes.forEach((f, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'triangle'
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, now + i * 0.09)
    g.gain.exponentialRampToValueAtTime(0.18, now + i * 0.09 + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.22)
    o.connect(g)
    g.connect(c.destination)
    o.start(now + i * 0.09)
    o.stop(now + i * 0.09 + 0.24)
  })
}
