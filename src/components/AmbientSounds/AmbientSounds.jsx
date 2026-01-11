import { useState, useRef, useEffect } from 'react'
import styles from './AmbientSounds.module.css'

const SOUND_OPTIONS = [
  {
    id: 'lofi-chill',
    name: 'Lofi Chill',
    description: 'Relaxing beats',
    type: 'stream',
    url: 'https://streams.ilovemusic.de/iloveradio17.mp3'
  },
  {
    id: 'lofi-hiphop',
    name: 'Lofi Hip Hop',
    description: 'Study vibes',
    type: 'stream',
    url: 'https://streams.ilovemusic.de/iloveradio21.mp3'
  },
  {
    id: 'chillout',
    name: 'Chillout',
    description: 'Ambient & downtempo',
    type: 'stream',
    url: 'https://ais-sa1.streamon.fm/7104_48k.aac'
  },
  {
    id: 'ambient',
    name: 'Ambient',
    description: 'Atmospheric soundscapes',
    type: 'stream',
    url: 'https://ice2.somafm.com/dronezone-128-mp3'
  },
]

export function AmbientSounds() {
  const [isOpen, setIsOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [soundId, setSoundId] = useState('lofi-chill')
  const [volume, setVolume] = useState(0.5)

  const audioRef = useRef(null)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
      audioRef.current.crossOrigin = 'anonymous'

      audioRef.current.addEventListener('playing', () => {
        setIsLoading(false)
        setIsPlaying(true)
      })

      audioRef.current.addEventListener('waiting', () => {
        setIsLoading(true)
      })

      audioRef.current.addEventListener('error', () => {
        setIsLoading(false)
        setIsPlaying(false)
      })
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
      }
    }
  }, [])

  // Update volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  const currentSound = SOUND_OPTIONS.find(s => s.id === soundId)

  const startPlaying = async () => {
    if (!audioRef.current || !currentSound) return

    setIsLoading(true)

    try {
      audioRef.current.src = currentSound.url
      audioRef.current.volume = volume
      await audioRef.current.play()
    } catch (err) {
      console.warn('Failed to play audio:', err)
      setIsLoading(false)
      setIsPlaying(false)
    }
  }

  const stopPlaying = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
    }
    setIsPlaying(false)
    setIsLoading(false)
  }

  const togglePlay = () => {
    if (isPlaying || isLoading) {
      stopPlaying()
    } else {
      startPlaying()
    }
  }

  const selectSound = (id) => {
    setSoundId(id)
    if (isPlaying) {
      // Will restart with new sound
      stopPlaying()
      setTimeout(() => {
        const sound = SOUND_OPTIONS.find(s => s.id === id)
        if (sound && audioRef.current) {
          setIsLoading(true)
          audioRef.current.src = sound.url
          audioRef.current.volume = volume
          audioRef.current.play().catch(() => {
            setIsLoading(false)
          })
        }
      }, 100)
    }
  }

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button
        className={`${styles.trigger} ${isPlaying ? styles.active : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Music"
        title="Music"
      >
        <MusicIcon />
        {isPlaying && <span className={styles.playingIndicator} />}
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <span className={styles.title}>Lofi Music</span>
            <button
              className={`${styles.playButton} ${isPlaying ? styles.playing : ''}`}
              onClick={togglePlay}
              disabled={isLoading}
              aria-label={isPlaying ? 'Stop' : 'Play'}
            >
              {isLoading ? <LoadingIcon /> : isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
          </div>

          <div className={styles.sounds}>
            {SOUND_OPTIONS.map((sound) => (
              <button
                key={sound.id}
                className={`${styles.soundOption} ${soundId === sound.id ? styles.selected : ''}`}
                onClick={() => selectSound(sound.id)}
              >
                <span className={styles.soundName}>{sound.name}</span>
                <span className={styles.soundDesc}>{sound.description}</span>
              </button>
            ))}
          </div>

          <div className={styles.volumeControl}>
            <VolumeIcon />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className={styles.volumeSlider}
              aria-label="Volume"
            />
          </div>

          <p className={styles.attribution}>
            Free internet radio streams
          </p>
        </div>
      )}
    </div>
  )
}

function MusicIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.14v14l11-7-11-7z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
    </svg>
  )
}

function LoadingIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.spinner}>
      <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
    </svg>
  )
}

function VolumeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  )
}
