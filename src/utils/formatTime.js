export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function formatTimeForTitle(seconds, sessionType) {
  const time = formatTime(seconds)
  const labels = {
    work: 'Focus',
    shortBreak: 'Break',
    longBreak: 'Long Break'
  }
  return `${time} - ${labels[sessionType]}`
}
