import { useEffect, useCallback } from 'react'

export function useKeyboardShortcut(key, callback, options = {}) {
  const {
    enabled = true,
    preventDefault = true,
    ignoreInputs = true
  } = options

  const handleKeyDown = useCallback((event) => {
    if (!enabled) return

    // Ignore if user is typing in an input
    if (ignoreInputs) {
      const target = event.target
      const isInput = target.tagName === 'INPUT' ||
                      target.tagName === 'TEXTAREA' ||
                      target.isContentEditable
      if (isInput) return
    }

    // Check if the pressed key matches
    const pressedKey = event.key.toLowerCase()
    const targetKey = key.toLowerCase()

    if (pressedKey === targetKey || (key === ' ' && event.code === 'Space')) {
      if (preventDefault) {
        event.preventDefault()
      }
      callback(event)
    }
  }, [key, callback, enabled, preventDefault, ignoreInputs])

  useEffect(() => {
    if (!enabled) return

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown, enabled])
}
