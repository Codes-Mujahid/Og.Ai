import { useEffect, useMemo, useRef, useState } from 'react'
import popupTemplate from './LaunchCountdownPopup.html?raw'
import './LaunchCountdownPopup.css'

function parseDeadline(targetDate, durationHours, storageKey) {
  const fallbackTime = Date.now() + durationHours * 60 * 60 * 1000

  if (targetDate) {
    const parsedTarget = new Date(targetDate).getTime()
    return Number.isNaN(parsedTarget) ? fallbackTime : parsedTarget
  }

  if (typeof window === 'undefined') return fallbackTime

  const storedValue = window.localStorage.getItem(storageKey)
  const storedTime = storedValue ? new Date(storedValue).getTime() : Number.NaN

  if (!Number.isNaN(storedTime)) return storedTime

  const nextDeadline = new Date(fallbackTime).toISOString()
  window.localStorage.setItem(storageKey, nextDeadline)
  return fallbackTime
}

function getTimeParts(deadline) {
  const totalMs = Math.max(deadline - Date.now(), 0)
  const totalSeconds = Math.floor(totalMs / 1000)

  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    totalMs,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export default function LaunchCountdownPopup({
  targetDate,
  durationHours = 24,
  storageKey = 'og-project-launch-countdown',
  badge = 'Project Launch',
  title = 'Launching in the next 24 hours',
  description = 'A new release is almost here. Stay ready while the live countdown runs on the homepage.',
}) {
  const popupRef = useRef(null)
  const [isOpen, setIsOpen] = useState(true)
  const [deadline, setDeadline] = useState(() =>
    parseDeadline(targetDate, durationHours, storageKey)
  )
  const [timeParts, setTimeParts] = useState(() =>
    getTimeParts(parseDeadline(targetDate, durationHours, storageKey))
  )

  useEffect(() => {
    const nextDeadline = parseDeadline(targetDate, durationHours, storageKey)
    setDeadline(nextDeadline)
    setTimeParts(getTimeParts(nextDeadline))
  }, [durationHours, storageKey, targetDate])

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const nextParts = getTimeParts(deadline)
      setTimeParts(nextParts)

      if (nextParts.totalMs <= 0) {
        window.clearInterval(intervalId)
      }
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [deadline])

  useEffect(() => {
    if (!isOpen || timeParts.totalMs <= 0) return undefined

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen, timeParts.totalMs])

  const html = useMemo(() => {
    const replacements = {
      badge,
      title,
      description,
      days: timeParts.days,
      hours: timeParts.hours,
      minutes: timeParts.minutes,
      seconds: timeParts.seconds,
    }

    return Object.entries(replacements).reduce(
      (template, [key, value]) =>
        template.replaceAll(`{{${key}}}`, escapeHtml(String(value))),
      popupTemplate
    )
  }, [badge, description, timeParts.days, timeParts.hours, timeParts.minutes, timeParts.seconds, title])

  useEffect(() => {
    const root = popupRef.current
    if (!root) return undefined

    const closeButton = root.querySelector('[data-popup-close]')
    const handleClose = () => setIsOpen(false)

    closeButton?.addEventListener('click', handleClose)

    return () => {
      closeButton?.removeEventListener('click', handleClose)
    }
  }, [html])

  if (!isOpen || timeParts.totalMs <= 0) return null

  return <div ref={popupRef} dangerouslySetInnerHTML={{ __html: html }} />
}
