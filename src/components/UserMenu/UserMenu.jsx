import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import styles from './UserMenu.module.css'

export function UserMenu({ onOpenHistory }) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const { user, signOut } = useAuth()

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleSignOut = async () => {
    await signOut()
    setIsOpen(false)
  }

  const handleHistoryClick = () => {
    onOpenHistory?.()
    setIsOpen(false)
  }

  const userInitial = user?.email?.[0]?.toUpperCase() || '?'

  return (
    <div className={styles.container} ref={menuRef}>
      <button
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="User menu"
        aria-expanded={isOpen}
      >
        <span className={styles.avatar}>{userInitial}</span>
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.userInfo}>
            <span className={styles.email}>{user?.email}</span>
          </div>

          <div className={styles.divider} />

          <button className={styles.menuItem} onClick={handleHistoryClick}>
            <HistoryIcon />
            <span>Session History</span>
          </button>

          <button className={styles.menuItem} onClick={handleSignOut}>
            <SignOutIcon />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  )
}

function HistoryIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function SignOutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}
