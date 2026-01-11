import { useTimer } from '../../context/TimerContext'
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut'
import styles from './Controls.module.css'

export function Controls() {
  const { isRunning, toggle, reset, skip, timeRemaining, totalTime } = useTimer()

  useKeyboardShortcut(' ', toggle)

  const hasStarted = timeRemaining < totalTime || isRunning

  return (
    <div className={styles.container}>
      <div className={styles.controls}>
        {hasStarted && (
          <button
            className={styles.secondaryButton}
            onClick={reset}
            aria-label="Reset timer"
          >
            <ResetIcon />
          </button>
        )}

        <button
          className={styles.primaryButton}
          onClick={toggle}
          aria-label={isRunning ? 'Pause timer' : 'Start timer'}
        >
          {isRunning ? <PauseIcon /> : <PlayIcon />}
        </button>

        {hasStarted && (
          <button
            className={styles.secondaryButton}
            onClick={skip}
            aria-label="Skip to next session"
          >
            <SkipIcon />
          </button>
        )}
      </div>
      <span className={styles.hint}>Press space to {isRunning ? 'pause' : 'start'}</span>
    </div>
  )
}

function PlayIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.14v14l11-7-11-7z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
    </svg>
  )
}

function ResetIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  )
}

function SkipIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
    </svg>
  )
}
