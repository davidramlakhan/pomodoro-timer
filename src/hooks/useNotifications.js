import { useCallback, useState, useEffect } from 'react'

export function useNotifications() {
  const [permission, setPermission] = useState('default')

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications')
      return false
    }

    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      return result === 'granted'
    } catch (error) {
      console.warn('Error requesting notification permission:', error)
      return false
    }
  }, [])

  const showNotification = useCallback((title, options = {}) => {
    if (permission !== 'granted') {
      return null
    }

    try {
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        silent: true, // We play our own sound
        ...options
      })

      // Auto-close after 5 seconds
      setTimeout(() => notification.close(), 5000)

      return notification
    } catch (error) {
      console.warn('Error showing notification:', error)
      return null
    }
  }, [permission])

  const notifySessionEnd = useCallback((sessionType) => {
    const messages = {
      work: {
        title: 'Focus session complete!',
        body: 'Great work! Time for a break.'
      },
      shortBreak: {
        title: 'Break is over',
        body: 'Ready to focus again?'
      },
      longBreak: {
        title: 'Long break is over',
        body: 'Feeling refreshed? Let\'s get back to work!'
      }
    }

    const message = messages[sessionType]
    if (message) {
      showNotification(message.title, { body: message.body })
    }
  }, [showNotification])

  return {
    permission,
    requestPermission,
    showNotification,
    notifySessionEnd
  }
}
