import { useTimer } from '../../context/TimerContext'
import styles from './DurationSettings.module.css'

export function DurationSettings() {
  const { settings, updateSettings, isRunning } = useTimer()

  const handleChange = (key, delta) => {
    const current = settings[key]
    const newValue = Math.max(1, Math.min(60, current + delta))
    updateSettings({ [key]: newValue })
  }

  return (
    <div className={styles.container}>
      <DurationControl
        label="Focus"
        value={settings.workDuration}
        onChange={(delta) => handleChange('workDuration', delta)}
        disabled={isRunning}
      />
      <DurationControl
        label="Short"
        value={settings.shortBreakDuration}
        onChange={(delta) => handleChange('shortBreakDuration', delta)}
        disabled={isRunning}
      />
      <DurationControl
        label="Long"
        value={settings.longBreakDuration}
        onChange={(delta) => handleChange('longBreakDuration', delta)}
        disabled={isRunning}
      />
    </div>
  )
}

function DurationControl({ label, value, onChange, disabled }) {
  return (
    <div className={styles.control}>
      <span className={styles.label}>{label}</span>
      <div className={styles.stepper}>
        <button
          className={styles.stepButton}
          onClick={() => onChange(-1)}
          disabled={disabled || value <= 1}
          aria-label={`Decrease ${label} duration`}
        >
          −
        </button>
        <span className={styles.value}>{value}</span>
        <button
          className={styles.stepButton}
          onClick={() => onChange(1)}
          disabled={disabled || value >= 60}
          aria-label={`Increase ${label} duration`}
        >
          +
        </button>
      </div>
    </div>
  )
}
