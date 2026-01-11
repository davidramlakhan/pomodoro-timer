import { useTimer } from '../../context/TimerContext'
import styles from './TaskInput.module.css'

export function TaskInput() {
  const { currentTask, setTask } = useTimer()

  return (
    <div className={styles.container}>
      <input
        type="text"
        className={styles.input}
        value={currentTask}
        onChange={(e) => setTask(e.target.value)}
        placeholder="What are you working on?"
        maxLength={100}
        aria-label="Current task"
      />
    </div>
  )
}
