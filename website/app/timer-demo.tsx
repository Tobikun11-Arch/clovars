'use client'

import { AnimatePresence, motion, useInView } from 'motion/react'
import Image from 'next/image'
import { createContext, useContext, useEffect, useRef, useState } from 'react'

const PROJECTS = [
  { name: 'Website redesign', color: '#ccff4f' },
  { name: 'Client calls', color: '#7dd3fc' },
  { name: 'Bug fixes', color: '#fdba74' }
]

// Seconds already logged "today" so the report isn't empty before the first run.
const SEED = [2 * 3600 + 10 * 60, 45 * 60, 1 * 3600 + 20 * 60]

// The demo runs 60x faster: one real second adds one minute.
const SPEED = 60

const pad = (n: number) => String(n).padStart(2, '0')
const clock = (s: number) =>
  `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(Math.floor(s % 60))}`
const short = (s: number) => `${Math.floor(s / 3600)}h ${pad(Math.floor((s % 3600) / 60))}m`

function useTimerState() {
  const [project, setProject] = useState(0)
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [totals, setTotals] = useState(SEED)
  const [demoInView, setDemoInView] = useState(true)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setElapsed((e) => e + SPEED / 10), 100)
    return () => clearInterval(id)
  }, [running])

  function toggle() {
    if (running) {
      setTotals((t) => t.map((v, i) => (i === project ? v + elapsed : v)))
      setElapsed(0)
    }
    setRunning(!running)
  }

  // A running timer scrolled out of view minimizes to the top of the page, like the app's mini timer.
  const minimized = running && !demoInView
  return { project, setProject, running, elapsed, totals, toggle, minimized, setDemoInView }
}

const TimerContext = createContext<ReturnType<typeof useTimerState> | null>(null)

export function TimerProvider({ children }: { children: React.ReactNode }) {
  return <TimerContext value={useTimerState()}>{children}</TimerContext>
}

function useTimer() {
  const timer = useContext(TimerContext)
  if (!timer) throw new Error('TimerDemo and MiniTimer must be inside TimerProvider')
  return timer
}

const RING = 2 * Math.PI * 54

/** The progress ring. Shares a layoutId so it flies between the demo window and the mini timer. */
function Ring({ elapsed, color, className }: { elapsed: number; color: string; className: string }) {
  return (
    <motion.div
      layoutId="timer-ring"
      className={className}
      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="54" className="timer__track" />
        <circle
          cx="60"
          cy="60"
          r="54"
          className="timer__progress"
          style={{ stroke: color, strokeDasharray: RING, strokeDashoffset: RING * (1 - (elapsed % 3600) / 3600) }}
        />
      </svg>
    </motion.div>
  )
}

export function TimerDemo() {
  const { project, setProject, running, elapsed, totals, toggle, minimized, setDemoInView } = useTimer()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.25 })
  useEffect(() => setDemoInView(inView), [inView, setDemoInView])

  const live = totals.map((v, i) => (running && i === project ? v + elapsed : v))
  const max = Math.max(...live)
  const day = live.reduce((a, b) => a + b, 0)

  return (
    <div ref={ref} className="window" aria-label="Interactive Clovars timer demo">
      <div className="window__bar">
        <span>Clovars</span>
        <span className="window__controls" aria-hidden="true">
          <i>&#8212;</i>
          <i>&#9633;</i>
          <i>&#10005;</i>
        </span>
      </div>

      <div className="window__body">
        <div className="timer">
          <div className="timer__ring">
            {!minimized && <Ring elapsed={elapsed} color={PROJECTS[project].color} className="timer__ring-svg" />}
            <div className="timer__readout">
              <span className="timer__clock">{clock(elapsed)}</span>
              <span className="timer__status">{running ? 'Running' : 'Stopped'}</span>
            </div>
          </div>

          <div className="timer__projects" role="radiogroup" aria-label="Project">
            {PROJECTS.map((p, i) => (
              <button
                key={p.name}
                type="button"
                role="radio"
                aria-checked={i === project}
                disabled={running}
                onClick={() => setProject(i)}
                className="chip"
              >
                <span className="dot" style={{ background: p.color }} />
                {p.name}
              </button>
            ))}
          </div>

          <button type="button" className={`timer__toggle ${running ? 'is-running' : ''}`} onClick={toggle}>
            {running ? 'Stop' : 'Start'}
          </button>
        </div>

        <div className="today">
          <div className="today__head">
            <span>Today</span>
            <strong>{short(day)}</strong>
          </div>
          <ul>
            {PROJECTS.map((p, i) => (
              <li key={p.name}>
                <div className="today__row">
                  <span>{p.name}</span>
                  <span className="tabular">{short(live[i])}</span>
                </div>
                <div className="today__bar">
                  <span style={{ width: `${(live[i] / max) * 100}%`, background: p.color }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="today__foot">Stop the timer and the time lands here.</p>
        </div>
      </div>
    </div>
  )
}

/** Floating mini timer at the top of the page while the running demo is scrolled away. */
export function MiniTimer() {
  const { project, elapsed, minimized } = useTimer()

  function backToTimer() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <AnimatePresence>
      {minimized && (
        <motion.button
          key="mini"
          type="button"
          className="mini"
          onClick={backToTimer}
          aria-label={`Timer running, ${clock(elapsed)} on ${PROJECTS[project].name}. Back to the timer`}
          initial={{ opacity: 0, y: -12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        >
          <span className="mini__icon">
            <Ring elapsed={elapsed} color={PROJECTS[project].color} className="mini__ring" />
            <Image src="/logo.png" alt="" width={22} height={22} />
          </span>
          <span className="mini__clock">{clock(elapsed)}</span>
          <span className="mini__project">
            <span className="dot" style={{ background: PROJECTS[project].color }} />
            {PROJECTS[project].name}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
