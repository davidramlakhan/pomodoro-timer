import { useTimer } from '../../context/TimerContext'
import styles from './DurationSettings.module.css'

export function DurationSettings() {
  const { settings, updateSettings, isRunning } = useTimer()

  const handleChange = (key, value) => {
    updateSettings({ [key]: parseInt(value) })
  }

  return (
    <div className={styles.container}>
      <DurationSlider
        label="Focus"
        value={settings.workDuration}
        min={5}
        max={60}
        step={5}
        onChange={(value) => handleChange('workDuration', value)}
        disabled={isRunning}
      />
      <DurationSlider
        label="Short Break"
        value={settings.shortBreakDuration}
        min={1}
        max={15}
        onChange={(value) => handleChange('shortBreakDuration', value)}
        disabled={isRunning}
      />
      <DurationSlider
        label="Long Break"
        value={settings.longBreakDuration}
        min={5}
        max={30}
        onChange={(value) => handleChange('longBreakDuration', value)}
        disabled={isRunning}
      />
    </div>
  )
}

function DurationSlider({ label, value, min, max, step = 1, onChange, disabled }) {
  return (
    <div className={`${styles.control} ${disabled ? styles.disabled : ''}`}>
      <div className={styles.labelRow}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>{value} min</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={styles.slider}
        aria-label={`${label} duration`}
      />
    </div>
  )
}
