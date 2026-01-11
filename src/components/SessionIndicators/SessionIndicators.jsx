import { useTimer } from '../../context/TimerContext'
import styles from './SessionIndicators.module.css'

export function SessionIndicators() {
  const { completedPomodoros } = useTimer()

  // Show indicators for the current set of 4, plus completed ones
  const currentSetCompleted = completedPomodoros % 4
  const totalSets = Math.floor(completedPomodoros / 4)

  return (
    <div className={styles.container}>
      <div className={styles.indicators}>
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={`${styles.dot} ${index < currentSetCompleted ? styles.completed : ''}`}
            aria-label={index < currentSetCompleted ? 'Completed pomodoro' : 'Pending pomodoro'}
          />
        ))}
      </div>
      {completedPomodoros > 0 && (
        <span className={styles.count}>
          {completedPomodoros} {completedPomodoros === 1 ? 'session' : 'sessions'} today
          {totalSets > 0 && ` (${totalSets} ${totalSets === 1 ? 'cycle' : 'cycles'})`}
        </span>
      )}
    </div>
  )
}
