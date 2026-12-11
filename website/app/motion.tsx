'use client'

import { MotionConfig, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

// reducedMotion="user": people with "reduce motion" on get fades only, no movement.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

const word = {
  hidden: { y: '110%' },
  show: { y: 0, transition: { duration: 0.9, ease } }
}

/** Heading whose words slide up out of a mask, one after another, when it scrolls into view. */
export function SplitText({
  as = 'h2',
  lines,
  delay = 0
}: {
  as?: 'h1' | 'h2'
  lines: string[]
  delay?: number
}) {
  const Tag = motion[as]
  return (
    <Tag
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}
    >
      {lines.map((line) => (
        <span className="line" key={line}>
          {line.split(' ').map((w, i) => (
            <span key={i}>
              {i > 0 && ' '}
              <span className="word-mask">
                <motion.span className="word" variants={word}>
                  {w}
                </motion.span>
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}

/** Fades and lifts its content in once it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div'
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'li'
}) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease, delay }}
    >
      {children}
    </Tag>
  )
}

/** Hero demo: drifts up and shrinks slightly as the page scrolls away from it. */
export function HeroParallax({ children }: { children: React.ReactNode }) {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 700], [0, -80])
  const scale = useTransform(scrollY, [0, 700], [1, 0.94])
  return <motion.div style={{ y, scale }}>{children}</motion.div>
}

/** Final call-to-action: grows from a smaller card to full size as it scrolls in. */
export function GrowOnScroll({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start center'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1])
  const radius = useTransform(scrollYProgress, [0, 1], [64, 36])
  return (
    <motion.section ref={ref} className={className} style={{ scale, borderRadius: radius }}>
      {children}
    </motion.section>
  )
}

/** Header that slides away while scrolling down and springs back on any scroll up. */
export function AutoHideHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 8)
    if (Math.abs(y - prev) < 4) return // ignore trackpad jitter
    setHidden(y > prev && y > 120)
  })

  return (
    <motion.header
      className={`${className ?? ''} ${scrolled ? 'is-scrolled' : ''}`}
      animate={{ y: hidden ? '-120%' : 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
    >
      {children}
    </motion.header>
  )
}
