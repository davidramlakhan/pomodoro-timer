import { useTimer } from '../../context/TimerContext'
import styles from './Settings.module.css'

export function Settings() {
  const { settings, updateSettings, settingsOpen, closeSettings } = useTimer()

  if (!settingsOpen) return null

  const handleChange = (key, value) => {
    const numValue = Math.max(1, Math.min(60, parseInt(value) || 1))
    updateSettings({ [key]: numValue })
  }

  return (
    <div className={styles.overlay} onClick={closeSettings}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Settings</h2>
          <button
            className={styles.closeButton}
            onClick={closeSettings}
            aria-label="Close settings"
          >
            <CloseIcon />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="work-duration">
              Focus Duration
            </label>
            <div className={styles.inputGroup}>
              <input
                id="work-duration"
                type="number"
                className={styles.input}
                value={settings.workDuration}
                onChange={(e) => handleChange('workDuration', e.target.value)}
                min="1"
                max="60"
              />
              <span className={styles.unit}>min</span>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="short-break">
              Short Break
            </label>
            <div className={styles.inputGroup}>
              <input
                id="short-break"
                type="number"
                className={styles.input}
                value={settings.shortBreakDuration}
                onChange={(e) => handleChange('shortBreakDuration', e.target.value)}
                min="1"
                max="60"
              />
              <span className={styles.unit}>min</span>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="long-break">
              Long Break
            </label>
            <div className={styles.inputGroup}>
              <input
                id="long-break"
                type="number"
                className={styles.input}
                value={settings.longBreakDuration}
                onChange={(e) => handleChange('longBreakDuration', e.target.value)}
                min="1"
                max="60"
              />
              <span className={styles.unit}>min</span>
            </div>
          </div>
        </div>

        <p className={styles.note}>
          Long break occurs after every 4 focus sessions
        </p>
      </div>
    </div>
  )
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}
