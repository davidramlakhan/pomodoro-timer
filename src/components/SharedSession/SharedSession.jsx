import styles from './SharedSession.module.css'

export function SharedSession({ sessionData, onClose }) {
  const { duration, task, type, date } = sessionData

  const sessionLabel = {
    work: 'Focus Session',
    shortBreak: 'Short Break',
    longBreak: 'Long Break'
  }[type] || 'Session'

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.badge}>Pomodoro Timer</div>

        <div className={styles.content}>
          <h1 className={styles.title}>{sessionLabel} Complete</h1>

          <div className={styles.duration}>
            <span className={styles.durationValue}>{duration}</span>
            <span className={styles.durationUnit}>minutes</span>
          </div>

          {task && (
            <p className={styles.task}>"{task}"</p>
          )}

          <p className={styles.date}>{formattedDate}</p>
        </div>

        <button className={styles.startButton} onClick={onClose}>
          Start Your Own Timer
        </button>
      </div>
    </div>
  )
}

export function parseShareParam() {
  const params = new URLSearchParams(window.location.search)
  const shareData = params.get('share')

  if (!shareData) return null

  try {
    const decoded = atob(shareData)
    return JSON.parse(decoded)
  } catch {
    return null
  }
}

export function createShareUrl(session) {
  const data = {
    duration: session.duration_minutes,
    task: session.task || null,
    type: session.session_type,
    date: session.completed_at
  }

  const encoded = btoa(JSON.stringify(data))
  const baseUrl = window.location.origin + window.location.pathname
  return `${baseUrl}?share=${encoded}`
}
