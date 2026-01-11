import { useState, useEffect } from 'react'
import { useTimer } from './context/TimerContext'
import { useAuth } from './context/AuthContext'
import { Timer } from './components/Timer/Timer'
import { Controls } from './components/Controls/Controls'
import { SessionIndicators } from './components/SessionIndicators/SessionIndicators'
import { TaskInput } from './components/TaskInput/TaskInput'
import { DurationSettings } from './components/DurationSettings/DurationSettings'
import { ThemeToggle } from './components/ThemeToggle/ThemeToggle'
import { Auth } from './components/Auth/Auth'
import { UserMenu } from './components/UserMenu/UserMenu'
import { History } from './components/History/History'
import { SharedSession, parseShareParam } from './components/SharedSession/SharedSession'
import { AmbientSounds } from './components/AmbientSounds/AmbientSounds'
import styles from './App.module.css'

function App() {
  const { focusMode, toggleFocusMode } = useTimer()
  const { user, loading, isConfigured } = useAuth()

  const [showAuth, setShowAuth] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [sharedSession, setSharedSession] = useState(null)

  useEffect(() => {
    const sessionData = parseShareParam()
    if (sessionData) {
      setSharedSession(sessionData)
    }
  }, [])

  const handleCloseSharedSession = () => {
    setSharedSession(null)
    // Remove the share parameter from URL
    window.history.replaceState({}, '', window.location.pathname)
  }

  if (sharedSession) {
    return <SharedSession sessionData={sharedSession} onClose={handleCloseSharedSession} />
  }

  return (
    <div className={`${styles.app} ${focusMode ? styles.focusMode : ''}`}>
      <header className={styles.header}>
        <div className={styles.headerLeft} />
        <div className={styles.headerRight}>
          <AmbientSounds />
          <button
            className={`${styles.iconButton} ${focusMode ? styles.active : ''}`}
            onClick={toggleFocusMode}
            aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
            title={focusMode ? 'Exit focus mode' : 'Focus mode'}
          >
            <FocusIcon />
          </button>
          <ThemeToggle />
          {isConfigured && !loading && (
            user ? (
              <UserMenu onOpenHistory={() => setShowHistory(true)} />
            ) : (
              <button
                className={styles.signInButton}
                onClick={() => setShowAuth(true)}
              >
                Sign in
              </button>
            )
          )}
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.content}>
          {!focusMode && <TaskInput />}
          <Timer />
          <Controls />
          {!focusMode && <SessionIndicators />}
          {!focusMode && <DurationSettings />}
          {!focusMode && !user && isConfigured && (
            <button
              className={styles.authPrompt}
              onClick={() => setShowAuth(true)}
            >
              Sign in to save your session history
            </button>
          )}
        </div>
      </main>

      {showAuth && <Auth onClose={() => setShowAuth(false)} />}
      {showHistory && <History onClose={() => setShowHistory(false)} />}
    </div>
  )
}

function FocusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

export default App
