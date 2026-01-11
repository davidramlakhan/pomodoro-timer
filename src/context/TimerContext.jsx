import { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react'
import { getStoredValue, setStoredValue } from '../hooks/useLocalStorage'
import { formatTimeForTitle } from '../utils/formatTime'
import { useAudio } from '../hooks/useAudio'
import { useNotifications } from '../hooks/useNotifications'
import { supabase } from '../lib/supabase'

const TimerContext = createContext(null)

const DEFAULT_SETTINGS = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15
}

function getInitialState() {
  const stored = getStoredValue('pomodoro-state', null)
  const settings = getStoredValue('pomodoro-settings', DEFAULT_SETTINGS)
  const today = new Date().toDateString()

  // Check if stored data is from today
  const storedDate = stored?.date
  const completedPomodoros = storedDate === today ? (stored?.completedPomodoros || 0) : 0

  return {
    timeRemaining: settings.workDuration * 60,
    totalTime: settings.workDuration * 60,
    isRunning: false,
    sessionType: 'work',
    completedPomodoros,
    pomodorosUntilLongBreak: 4 - (completedPomodoros % 4),
    currentTask: stored?.currentTask || '',
    focusMode: false,
    settingsOpen: false,
    settings,
    date: today
  }
}

function timerReducer(state, action) {
  switch (action.type) {
    case 'TICK':
      return {
        ...state,
        timeRemaining: Math.max(0, state.timeRemaining - 1)
      }

    case 'START':
      return {
        ...state,
        isRunning: true
      }

    case 'PAUSE':
      return {
        ...state,
        isRunning: false
      }

    case 'TOGGLE':
      return {
        ...state,
        isRunning: !state.isRunning
      }

    case 'RESET':
      const resetDuration = getDurationForSession(state.sessionType, state.settings)
      return {
        ...state,
        timeRemaining: resetDuration * 60,
        totalTime: resetDuration * 60,
        isRunning: false
      }

    case 'SKIP':
    case 'SESSION_COMPLETE': {
      const isWorkSession = state.sessionType === 'work'
      const newCompletedPomodoros = action.type === 'SESSION_COMPLETE' && isWorkSession
        ? state.completedPomodoros + 1
        : state.completedPomodoros

      const pomodorosUntilLongBreak = 4 - (newCompletedPomodoros % 4)

      let nextSessionType
      if (state.sessionType === 'work') {
        nextSessionType = pomodorosUntilLongBreak === 4 && newCompletedPomodoros > 0
          ? 'longBreak'
          : 'shortBreak'
      } else {
        nextSessionType = 'work'
      }

      const nextDuration = getDurationForSession(nextSessionType, state.settings)

      return {
        ...state,
        sessionType: nextSessionType,
        timeRemaining: nextDuration * 60,
        totalTime: nextDuration * 60,
        isRunning: false,
        completedPomodoros: newCompletedPomodoros,
        pomodorosUntilLongBreak: nextSessionType === 'work' ? pomodorosUntilLongBreak : state.pomodorosUntilLongBreak
      }
    }

    case 'SET_TASK':
      return {
        ...state,
        currentTask: action.payload
      }

    case 'TOGGLE_FOCUS_MODE':
      return {
        ...state,
        focusMode: !state.focusMode
      }

    case 'TOGGLE_SETTINGS':
      return {
        ...state,
        settingsOpen: !state.settingsOpen
      }

    case 'CLOSE_SETTINGS':
      return {
        ...state,
        settingsOpen: false
      }

    case 'UPDATE_SETTINGS': {
      const newSettings = { ...state.settings, ...action.payload }
      // If timer hasn't started yet, update the current session duration
      const currentDuration = getDurationForSession(state.sessionType, state.settings)
      const newDuration = getDurationForSession(state.sessionType, newSettings)

      const shouldUpdateTime = state.timeRemaining === currentDuration * 60 && !state.isRunning

      return {
        ...state,
        settings: newSettings,
        timeRemaining: shouldUpdateTime ? newDuration * 60 : state.timeRemaining,
        totalTime: shouldUpdateTime ? newDuration * 60 : state.totalTime
      }
    }

    case 'CHECK_DATE': {
      const today = new Date().toDateString()
      if (state.date !== today) {
        return {
          ...state,
          completedPomodoros: 0,
          pomodorosUntilLongBreak: 4,
          date: today
        }
      }
      return state
    }

    default:
      return state
  }
}

function getDurationForSession(sessionType, settings) {
  switch (sessionType) {
    case 'work':
      return settings.workDuration
    case 'shortBreak':
      return settings.shortBreakDuration
    case 'longBreak':
      return settings.longBreakDuration
    default:
      return settings.workDuration
  }
}

export function TimerProvider({ children, user }) {
  const [state, dispatch] = useReducer(timerReducer, null, getInitialState)
  const intervalRef = useRef(null)
  const fiveMinAlertRef = useRef(false)
  const { playCompletionSound, initAudio } = useAudio()
  const { notifySessionEnd, requestPermission, permission } = useNotifications()

  // Save session to Supabase
  const saveSessionToSupabase = useCallback(async (sessionType, durationMinutes, task) => {
    if (!user || !supabase) return

    try {
      await supabase.from('sessions').insert({
        user_id: user.id,
        session_type: sessionType,
        duration_minutes: durationMinutes,
        task: task || null
      })
    } catch (error) {
      console.warn('Failed to save session:', error)
    }
  }, [user])

  // Timer countdown logic
  useEffect(() => {
    if (state.isRunning) {
      intervalRef.current = setInterval(() => {
        dispatch({ type: 'TICK' })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [state.isRunning])

  // Handle session completion
  useEffect(() => {
    if (state.timeRemaining === 0 && state.isRunning) {
      playCompletionSound()
      notifySessionEnd(state.sessionType)

      // Save to Supabase before dispatching (to capture current sessionType)
      const duration = getDurationForSession(state.sessionType, state.settings)
      saveSessionToSupabase(state.sessionType, duration, state.currentTask)

      dispatch({ type: 'SESSION_COMPLETE' })
    }
  }, [state.timeRemaining, state.isRunning, state.sessionType, state.settings, state.currentTask, playCompletionSound, notifySessionEnd, saveSessionToSupabase])

  // Voice alert at 5 minutes remaining
  useEffect(() => {
    const fiveMinutesInSeconds = 5 * 60

    // Reset alert flag when session changes or timer resets
    if (state.timeRemaining > fiveMinutesInSeconds) {
      fiveMinAlertRef.current = false
    }

    // Trigger voice alert at exactly 5 minutes
    if (state.isRunning && state.timeRemaining === fiveMinutesInSeconds && !fiveMinAlertRef.current) {
      fiveMinAlertRef.current = true

      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance('lock in now')
        utterance.rate = 0.9
        utterance.pitch = 1
        utterance.volume = 0.8
        window.speechSynthesis.speak(utterance)
      }
    }
  }, [state.timeRemaining, state.isRunning, state.sessionType])

  // Update document title
  useEffect(() => {
    if (state.isRunning || state.timeRemaining < state.totalTime) {
      document.title = formatTimeForTitle(state.timeRemaining, state.sessionType)
    } else {
      document.title = 'Pomodoro'
    }

    return () => {
      document.title = 'Pomodoro'
    }
  }, [state.timeRemaining, state.sessionType, state.isRunning, state.totalTime])

  // Persist state to localStorage
  useEffect(() => {
    setStoredValue('pomodoro-state', {
      completedPomodoros: state.completedPomodoros,
      currentTask: state.currentTask,
      date: state.date
    })
  }, [state.completedPomodoros, state.currentTask, state.date])

  // Persist settings
  useEffect(() => {
    setStoredValue('pomodoro-settings', state.settings)
  }, [state.settings])

  // Check for date change periodically
  useEffect(() => {
    const checkDate = () => dispatch({ type: 'CHECK_DATE' })
    const interval = setInterval(checkDate, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [])

  // Actions
  const start = useCallback(() => {
    initAudio()
    if (permission === 'default') {
      requestPermission()
    }
    dispatch({ type: 'START' })
  }, [initAudio, permission, requestPermission])

  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE' })
  }, [])

  const toggle = useCallback(() => {
    if (!state.isRunning) {
      start()
    } else {
      pause()
    }
  }, [state.isRunning, start, pause])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  const skip = useCallback(() => {
    dispatch({ type: 'SKIP' })
  }, [])

  const setTask = useCallback((task) => {
    dispatch({ type: 'SET_TASK', payload: task })
  }, [])

  const toggleFocusMode = useCallback(() => {
    dispatch({ type: 'TOGGLE_FOCUS_MODE' })
  }, [])

  const toggleSettings = useCallback(() => {
    dispatch({ type: 'TOGGLE_SETTINGS' })
  }, [])

  const closeSettings = useCallback(() => {
    dispatch({ type: 'CLOSE_SETTINGS' })
  }, [])

  const updateSettings = useCallback((newSettings) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: newSettings })
  }, [])

  const value = {
    ...state,
    start,
    pause,
    toggle,
    reset,
    skip,
    setTask,
    toggleFocusMode,
    toggleSettings,
    closeSettings,
    updateSettings,
    progress: 1 - (state.timeRemaining / state.totalTime)
  }

  return (
    <TimerContext.Provider value={value}>
      {children}
    </TimerContext.Provider>
  )
}

export function useTimer() {
  const context = useContext(TimerContext)
  if (!context) {
    throw new Error('useTimer must be used within a TimerProvider')
  }
  return context
}
