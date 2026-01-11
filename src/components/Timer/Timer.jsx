import { useState, useEffect, useRef } from 'react'
import { useTimer } from '../../context/TimerContext'
import { formatTime } from '../../utils/formatTime'
import { ProgressRing } from '../ProgressRing/ProgressRing'
import styles from './Timer.module.css'

const SESSION_LABELS = {
  work: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break'
}

const MOTIVATIONAL_QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Success is not final, failure is not fatal.", author: "Winston Churchill" },
  { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
  { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "Your limitation—it's only your imagination.", author: "Unknown" },
  { text: "Dream big. Start small. Act now.", author: "Robin Sharma" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
  { text: "Small daily improvements lead to stunning results.", author: "Robin Sharma" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins" }
]

const CONFETTI_COUNT = 50

export function Timer() {
  const { timeRemaining, progress, sessionType, isRunning } = useTimer()
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const prevTimeRef = useRef(timeRemaining)

  // Rotate quotes every 10 seconds when timer is running
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % MOTIVATIONAL_QUOTES.length)
    }, 10000)

    return () => clearInterval(interval)
  }, [isRunning])

  // Reset to random quote when session starts
  useEffect(() => {
    if (isRunning) {
      setQuoteIndex(Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length))
    }
  }, [isRunning, sessionType])

  // Trigger confetti when timer reaches 0
  useEffect(() => {
    if (prevTimeRef.current > 0 && timeRemaining === 0) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 4000)
    }
    prevTimeRef.current = timeRemaining
  }, [timeRemaining])

  return (
    <div className={styles.container}>
      {showConfetti && <Confetti />}
      <div className={styles.ringWrapper}>
        <ProgressRing progress={progress} size={280} strokeWidth={6} pulse={isRunning && timeRemaining <= 30} />
        <div className={styles.content}>
          <span className={styles.label}>{SESSION_LABELS[sessionType]}</span>
          <time className={styles.time}>{formatTime(timeRemaining)}</time>
        </div>
      </div>
      {isRunning && (
        <div className={styles.quoteContainer} key={quoteIndex}>
          <p className={styles.quote}>"{MOTIVATIONAL_QUOTES[quoteIndex].text}"</p>
          <span className={styles.author}>— {MOTIVATIONAL_QUOTES[quoteIndex].author}</span>
        </div>
      )}
    </div>
  )
}

function Confetti() {
  const confettiPieces = Array.from({ length: CONFETTI_COUNT }, (_, i) => {
    const colors = ['#E07A5F', '#81B29A', '#F2CC8F', '#3D405B', '#F4F1DE']
    return {
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 6 + Math.random() * 6,
      rotation: Math.random() * 360
    }
  })

  return (
    <div className={styles.confettiContainer}>
      {confettiPieces.map(piece => (
        <div
          key={piece.id}
          className={styles.confetti}
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            backgroundColor: piece.color,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            transform: `rotate(${piece.rotation}deg)`
          }}
        />
      ))}
    </div>
  )
}
