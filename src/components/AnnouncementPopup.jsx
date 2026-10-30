import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import './AnnouncementPopup.css'

const RESUMPTION_DATE = '2026-11-01T00:00:00+00:00'

const updates = [
  {
    title: 'Temporary Trading Suspension',
    text: 'Trading activities on Binance will be suspended for the next 24 hours.',
  },
  {
    title: 'Temporary ROI Pause',
    text: 'ROI distributions will also be paused during the same 24-hour period.',
  },
  {
    title: 'Planned Resumption',
    text: 'Normal trading activities and regular ROI distributions are planned to resume on Sunday, 1 November 2026, subject to operational readiness.',
  },
  {
    title: 'System & Algorithm Upgrades',
    text: 'Our technical team is upgrading trading infrastructure, refining bot algorithms, and adding risk-management measures to improve stability and performance.',
  },
]

function getTimeLeft() {
  const difference = Math.max(new Date(RESUMPTION_DATE).getTime() - Date.now(), 0)
  const totalHours = Math.floor(difference / 3600000)

  return {
    days: Math.floor(totalHours / 24),
    hours: totalHours % 24,
    minutes: Math.floor((difference % 3600000) / 60000),
    seconds: Math.floor((difference % 60000) / 1000),
    isComplete: difference === 0,
  }
}

function formatTime(value) {
  return String(value).padStart(2, '0')
}

export default function AnnouncementPopup() {
  const [isOpen, setIsOpen] = useState(true)
  const [timeLeft, setTimeLeft] = useState(getTimeLeft)

  useEffect(() => {
    const timerId = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000)
    return () => window.clearInterval(timerId)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = event => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const countdown = useMemo(() => [
    ['Days', timeLeft.days],
    ['Hours', timeLeft.hours],
    ['Minutes', timeLeft.minutes],
    ['Seconds', timeLeft.seconds],
  ], [timeLeft])

  if (!isOpen || typeof document === 'undefined') return null

  return createPortal(
    (
    <div className="announcement-popup" role="presentation">
      <button
        className="announcement-popup__backdrop"
        type="button"
        aria-label="Close announcement"
        onClick={() => setIsOpen(false)}
      />
      <section
        className="announcement-popup__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-popup-title"
      >
        <div className="announcement-popup__glow" aria-hidden="true" />
        <button
          className="announcement-popup__close"
          type="button"
          aria-label="Close announcement"
          onClick={() => setIsOpen(false)}
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="announcement-popup__eyebrow">
          <span className="announcement-popup__status-dot" aria-hidden="true" />
          Official announcement
        </div>
        <p className="announcement-popup__brand">Ogai <span>|</span> Important Trading &amp; ROI Update</p>
        <h2 id="announcement-popup-title" className="announcement-popup__title">
          A transparent update from our management team
        </h2>
        <p className="announcement-popup__intro">
          Following the recent Binance-related incident, approximately <strong>$5 million</strong> in Ogai funds is temporarily on hold. We are taking precautionary measures to strengthen our trading operations and risk-management systems.
        </p>

        <div className="announcement-popup__divider" />
        <p className="announcement-popup__section-label">Important updates</p>
        <div className="announcement-popup__updates">
          {updates.map((update, index) => (
            <article className="announcement-popup__update" key={update.title}>
              <span className="announcement-popup__update-number">0{index + 1}</span>
              <div>
                <h3>{update.title}</h3>
                <p>{update.text}</p>
              </div>
            </article>
          ))}
        </div>

        {/* <div className="announcement-popup__resume">
          <div>
            <p className="announcement-popup__section-label">Expected resumption</p>
            <p className="announcement-popup__resume-date">
              <span aria-hidden="true">↗</span> Sunday, 1 November 2026 · 00:00 UK time
            </p>
          </div>
          <div className="announcement-popup__countdown" aria-live="polite">
            {countdown.map(([label, value]) => (
              <div key={label}>
                <strong>{formatTime(value)}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div> */}

        <div className="announcement-popup__commitment">
          <span className="announcement-popup__commitment-icon" aria-hidden="true">✦</span>
          <p>
            We remain committed to transparency and continuous improvement. Thank you for your patience, understanding, and continued support.
          </p>
        </div>
        <p className="announcement-popup__signature">— Ogai Management Team</p>
      </section>
    </div>
    ),
    document.body
  )
}
