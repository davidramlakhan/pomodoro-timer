import { useCallback, useRef } from 'react'

export function useAudio() {
  const audioContextRef = useRef(null)

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    return audioContextRef.current
  }, [])

  const playNote = useCallback((frequency, startTime, duration, audioContext) => {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, startTime)

    // Gentle envelope for pleasant sound
    gainNode.gain.setValueAtTime(0, startTime)
    gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.02)
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration)

    oscillator.start(startTime)
    oscillator.stop(startTime + duration)
  }, [])

  const playCompletionSound = useCallback(() => {
    try {
      const audioContext = getAudioContext()

      // Resume context if suspended (required for autoplay policies)
      if (audioContext.state === 'suspended') {
        audioContext.resume()
      }

      const now = audioContext.currentTime

      // Pleasant ascending chime: C5, E5, G5
      const notes = [
        { frequency: 523.25, time: 0 },      // C5
        { frequency: 659.25, time: 0.15 },   // E5
        { frequency: 783.99, time: 0.30 },   // G5
      ]

      notes.forEach(({ frequency, time }) => {
        playNote(frequency, now + time, 0.4, audioContext)
      })
    } catch (error) {
      console.warn('Could not play audio:', error)
    }
  }, [getAudioContext, playNote])

  // Initialize audio context on user interaction
  const initAudio = useCallback(() => {
    const audioContext = getAudioContext()
    if (audioContext.state === 'suspended') {
      audioContext.resume()
    }
  }, [getAudioContext])

  return { playCompletionSound, initAudio }
}
