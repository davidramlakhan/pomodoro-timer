import { useTimer } from '../../context/TimerContext'
import { formatTime } from '../../utils/formatTime'
import { ProgressRing } from '../ProgressRing/ProgressRing'
import styles from './Timer.module.css'

const SESSION_LABELS = {
  work: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break'
}

export function Timer() {
  const { timeRemaining, progress, sessionType } = useTimer()

  return (
    <div className={styles.container}>
      <div className={styles.ringWrapper}>
        <ProgressRing progress={progress} size={280} strokeWidth={6} />
        <div className={styles.content}>
          <span className={styles.label}>{SESSION_LABELS[sessionType]}</span>
          <time className={styles.time}>{formatTime(timeRemaining)}</time>
        </div>
      </div>
    </div>
  )
}
