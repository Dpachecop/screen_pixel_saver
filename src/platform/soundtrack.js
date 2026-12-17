import { measure, scores } from '../domain/music.js'

const pitch = (note) => 440 * 2 ** ((note - 69) / 12)

// Un instrumento dura una nota. El navegador libera sus nodos al terminar.
function voice(ctx, destination, start, duration, level, attack, frequency, type = 'sine') {
  const source = ctx.createOscillator()
  const envelope = ctx.createGain()
  envelope.gain.value = 0
  source.type = type
  source.frequency.setValueAtTime(frequency, start)
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(level, start + attack)
  envelope.gain.exponentialRampToValueAtTime(0.00001, start + duration)
  source.connect(envelope).connect(destination)
  source.start(start)
  source.stop(start + duration)
  return source
}

function percussion(ctx, out, buffer, start, event) {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = event.instrument === 'hat' ? 6300 : 1650
  filter.Q.value = 0.7
  const envelope = ctx.createGain()
  envelope.gain.value = 0
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(event.strength, start + 0.005)
  envelope.gain.exponentialRampToValueAtTime(0.00001, start + event.duration)
  source.connect(filter).connect(envelope).connect(out)
  source.start(start)
  source.stop(start + event.duration)
}

function instruments(ctx, output, noise, tempo) {
  const piano = ctx.createBiquadFilter()
  piano.type = 'lowpass'
  piano.frequency.value = 2400
  piano.connect(output)
  const echo = ctx.createDelay()
  const tap = ctx.createGain()
  echo.delayTime.value = 0.75 * tempo
  tap.gain.value = 0.17
  piano.connect(echo).connect(tap).connect(output)

  return (event, time) => {
    const { instrument, note, duration, strength, offset } = event
    const start = time + offset
    const hz = pitch(note)
    if (instrument === 'kick') {
      const kick = voice(ctx, output, start, duration, strength, 0.006, 108)
      kick.frequency.exponentialRampToValueAtTime(49, start + 0.105)
    } else if (instrument === 'brush' || instrument === 'hat') {
      percussion(ctx, output, noise, start, event)
    } else if (instrument === 'bass') {
      voice(ctx, output, start, duration, strength, 0.035, hz)
      voice(ctx, output, start, duration, strength * 0.16, 0.023, hz * 2)
    } else {
      // Ataque de campana y segundo oscilador ligeramente desafinado.
      const lead = instrument === 'lead'
      const when = start + (lead ? 0.024 : (note % 5) * 0.009)
      voice(ctx, piano, when, duration, strength, 0.028, hz)
      voice(ctx, piano, when, duration * 0.83, strength * 0.26, 0.04, hz * 1.003, 'triangle')
      voice(ctx, piano, when, 0.31, strength * (lead ? 0.29 : 0.15), 0.009, hz * 2.004)
    }
  }
}

export function compose(ctx, destination, score) {
  const noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1
  const sound = instruments(ctx, destination, noise, 60 / score.bpm)
  const barLength = 240 / score.bpm
  let bar = 0
  return (start) => {
    for (const event of measure(score, bar++)) sound(event, start)
    return start + barLength
  }
}

export function createSoundtrack() {
  let ctx, gain, timer, current

  function silence() {
    clearInterval(timer)
    if (!gain) return
    const ending = gain
    const now = ctx.currentTime
    ending.gain.cancelScheduledValues(now)
    ending.gain.setTargetAtTime(0, now, 0.018)
    setTimeout(() => ending.disconnect(), 130)
    gain = current = null
  }

  // Se inicia durante el toque del usuario, incluso si la primera escena
  // de una lista con rotación es silenciosa.
  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return false
    try {
      ctx ??= new Audio()
      const active = ctx
      const session = gain
      active.resume().catch(() => {
        if (ctx === active && gain === session) silence()
      })
      return true
    } catch {
      // Un dispositivo de sonido no disponible no impide reproducir el dibujo.
      return false
    }
  }

  function play(key, volume) {
    if (!scores[key] || !volume) {
      silence()
      return
    }
    if (current === key) {
      if (ctx.state !== 'running') prepare()
      return
    }
    silence()
    if (!ctx && !prepare()) return
    const active = ctx
    current = key
    gain = active.createGain()
    gain.gain.value = 0
    gain.gain.setTargetAtTime(volume, active.currentTime, 0.055)
    gain.connect(active.destination)
    if (active.state !== 'running') prepare()
    const nextBar = compose(active, gain, scores[key])
    let time = active.currentTime + 0.035
    // El reloj de audio, independiente de los FPS, fija los tiempos precisos.
    const schedule = () => {
      if (time < active.currentTime + 0.5) time = nextBar(Math.max(time, active.currentTime + 0.01))
    }
    schedule()
    timer = setInterval(schedule, 150)
  }

  return {
    play,
    prepare,
    silence,
    pause() {
      const active = ctx
      active?.suspend().catch(() => {
        if (active === ctx) silence()
      })
    },
    close() {
      silence()
      const retiring = ctx
      ctx = null
      if (retiring) setTimeout(() => retiring.close().catch(() => {}), 150)
    },
  }
}
