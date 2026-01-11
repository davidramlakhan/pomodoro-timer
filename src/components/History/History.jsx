import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { createShareUrl } from '../SharedSession/SharedSession'
import styles from './History.module.css'

export function History({ onClose }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [sharedSessionId, setSharedSessionId] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    if (!user || !supabase) return

    const fetchSessions = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(100)

      if (!error && data) {
        setSessions(data)
      }
      setLoading(false)
    }

    fetchSessions()
  }, [user])

  const groupedSessions = groupByDate(sessions)
  const totalMinutes = sessions
    .filter(s => s.session_type === 'work')
    .reduce((sum, s) => sum + s.duration_minutes, 0)
  const totalSessions = sessions.filter(s => s.session_type === 'work').length

  const handleShareSession = async (session) => {
    const sessionLabel = getSessionLabel(session.session_type)
    const taskText = session.task ? ` on "${session.task}"` : ''
    const shareUrl = createShareUrl(session)
    const shareText = `Just completed a ${session.duration_minutes} min ${sessionLabel.toLowerCase()} session${taskText}!\n\n${shareUrl}`

    const shareData = {
      title: 'Pomodoro Session',
      text: `Just completed a ${session.duration_minutes} min ${sessionLabel.toLowerCase()} session${taskText}!`,
      url: shareUrl,
    }

    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(shareText)
        setSharedSessionId(session.id)
        setTimeout(() => setSharedSessionId(null), 2000)
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareText)
          setSharedSessionId(session.id)
          setTimeout(() => setSharedSessionId(null), 2000)
        } catch {
          // silently fail
        }
      }
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Session History</h2>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{totalSessions}</span>
            <span className={styles.statLabel}>Focus sessions</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{formatDuration(totalMinutes)}</span>
            <span className={styles.statLabel}>Total focus time</span>
          </div>
        </div>

        <div className={styles.content}>
          {loading ? (
            <p className={styles.empty}>Loading...</p>
          ) : sessions.length === 0 ? (
            <p className={styles.empty}>No sessions yet. Complete a pomodoro to start tracking!</p>
          ) : (
            Object.entries(groupedSessions).map(([date, daySessions]) => (
              <div key={date} className={styles.dayGroup}>
                <h3 className={styles.dateHeader}>{formatDateHeader(date)}</h3>
                <div className={styles.sessionList}>
                  {daySessions.map((session) => (
                    <div key={session.id} className={styles.session}>
                      <div className={styles.sessionInfo}>
                        <span className={`${styles.sessionType} ${styles[session.session_type]}`}>
                          {getSessionLabel(session.session_type)}
                        </span>
                        {session.task && (
                          <span className={styles.task}>{session.task}</span>
                        )}
                      </div>
                      <div className={styles.sessionActions}>
                        <div className={styles.sessionMeta}>
                          <span className={styles.duration}>{session.duration_minutes} min</span>
                          <span className={styles.time}>
                            {formatTime(session.completed_at)}
                          </span>
                        </div>
                        <button
                          className={styles.sessionShareButton}
                          onClick={() => handleShareSession(session)}
                          aria-label="Share this session"
                          title="Share"
                        >
                          {sharedSessionId === session.id ? <CheckIcon /> : <ShareIcon />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function groupByDate(sessions) {
  return sessions.reduce((groups, session) => {
    const date = new Date(session.completed_at).toLocaleDateString()
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(session)
    return groups
  }, {})
}

function formatDateHeader(dateString) {
  const date = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  })
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  })
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

function getSessionLabel(type) {
  const labels = {
    work: 'Focus',
    shortBreak: 'Short Break',
    longBreak: 'Long Break'
  }
  return labels[type] || type
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}
