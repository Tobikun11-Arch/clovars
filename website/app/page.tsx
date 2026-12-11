import Image from 'next/image'
import { AutoHideHeader, GrowOnScroll, HeroParallax, Reveal, SplitText } from './motion'
import { MiniTimer, TimerDemo, TimerProvider } from './timer-demo'
import { WhatsNew } from './whats-new'

const REPO = 'https://github.com/Tobikun11-Arch/clovars'

type Asset = { name: string; size: number; browser_download_url: string; digest?: string | null }
type Release = { tag_name: string; html_url: string; assets: Asset[] }

// Rebuilt at most every 5 minutes, so a new GitHub release shows up without a redeploy.
export const revalidate = 300

async function getLatestInstaller() {
  try {
    const res = await fetch('https://api.github.com/repos/Tobikun11-Arch/clovars/releases/latest', {
      next: { revalidate }
    })
    if (!res.ok) return null
    const release: Release = await res.json()
    const setup = release.assets.find((a) => a.name.endsWith('-setup.exe'))
    return setup ? { release, setup } : null
  } catch {
    return null // GitHub unreachable: the buttons fall back to the releases page
  }
}

const FEATURES = [
  ['A timer in your tray', 'Start and stop from the system tray without opening the app.'],
  ['Mini timer', 'A small floating timer stays on screen while you work, and hides when the main window is open.'],
  ['Auto-pause', 'Walk away for 10 minutes and the timer pauses itself, so lunch never ends up on a client.'],
  ['Clients, projects, tasks, tags', 'Organize work the way you bill your clients.'],
  ['Reports that answer the question', 'Group by project, member or date, then export to CSV.'],
  ['Workspaces for the team', 'Owner, Admin and Member roles. Invite people by email or with a code, on the Team plan.']
]

const PLANS = [
  {
    name: 'Free',
    badge: null,
    price: '$0',
    unit: 'forever',
    note: 'For tracking your own time.',
    features: [
      'Unlimited time tracking',
      'Tray timer, mini timer and auto-pause',
      'Clients, projects, tasks and tags',
      'Your own reports and CSV export'
    ],
    cta: 'Download free',
    featured: false
  },
  {
    name: 'Team',
    badge: '14-day free trial',
    price: '$4',
    unit: 'per user / month',
    note: 'Or $3 per user / month billed yearly. No card needed for the trial.',
    features: [
      'Everything in Free',
      'Invite as many teammates as you need',
      'Owner, Admin and Member roles',
      "Everyone's time in reports, grouped by member",
      "Export the whole team's time to CSV"
    ],
    cta: 'Start free, invite your team',
    featured: true
  }
]

function WindowsLogo() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M0 2.2 6.5 1.3v6.3H0zM7.3 1.2 16 0v7.6H7.3zM0 8.4h6.5v6.3L0 13.8zM7.3 8.4H16V16l-8.7-1.2z" />
    </svg>
  )
}

export default async function Home() {
  const latest = await getLatestInstaller()
  const href = latest?.setup.browser_download_url ?? `${REPO}/releases/latest`
  const version = latest?.release.tag_name.replace(/^v/, '')

  const download = (
    <a className="cta" href={href}>
      <WindowsLogo />
      Download for Windows
    </a>
  )

  return (
    <TimerProvider>
      <MiniTimer />
      <AutoHideHeader className="nav">
        <a className="brand" href="/">
          <Image src="/logo.png" alt="" width={30} height={30} priority />
          clovars
        </a>
        <nav>
          <a className="pill" href="#pricing">Pricing</a>
          <a className="pill" href={REPO}>GitHub</a>
          <a className="pill pill--dark" href={href}>
            <WindowsLogo />
            Get Clovars
          </a>
        </nav>
      </AutoHideHeader>

      <main>
        <section className="hero">
          <div className="hero__copy">
            <Reveal>
              <span className="badge">
                <span className="badge__dot" />
                {version ? `Version ${version} is out` : 'Free and open source'}
              </span>
            </Reveal>
            <SplitText as="h1" lines={['Know where', 'the hours go.']} delay={0.1} />
            <Reveal delay={0.5}>
              <p className="lede">Time tracking for small teams on Windows. Start the timer, get back to work.</p>
            </Reveal>
            <Reveal delay={0.65}>
              {download}
              <p className="fine">
                Free for solo use · Windows 10 and 11
                {latest && <> · {(latest.setup.size / 1048576).toFixed(0)} MB</>}
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.4} className="hero__demo">
            <HeroParallax>
              <p className="note note--demo" aria-hidden="true">
                go on, press start
                <svg viewBox="0 0 60 40" className="note__arrow">
                  <path d="M4 6 C 20 4, 40 12, 50 32 M50 32 l-9 -3 M50 32 l1 -9" />
                </svg>
              </p>
              <TimerDemo />
              <p className="note note--speed" aria-hidden="true">(running 60× faster, for your patience)</p>
            </HeroParallax>
          </Reveal>
        </section>

        <section className="block">
          <SplitText lines={['Everything lives', 'in the tray.']} />
          <dl className="features">
            {FEATURES.map(([title, body], i) => (
              <Reveal key={title} delay={(i % 2) * 0.1 + Math.floor(i / 2) * 0.05}>
                <dt>{title}</dt>
                <dd>{body}</dd>
              </Reveal>
            ))}
          </dl>
        </section>

        <section className="block block--stacked" id="pricing">
          <SplitText lines={['Free for you.', 'Fair for your team.']} />
          <div className="plans">
            {PLANS.map((plan, i) => (
              <Reveal key={plan.name} delay={i * 0.12} className={`plan ${plan.featured ? 'plan--featured' : ''}`}>
                <div className="plan__head">
                  <h3>{plan.name}</h3>
                  {plan.badge && <span className="plan__badge">{plan.badge}</span>}
                </div>
                <p className="plan__price">
                  <strong>{plan.price}</strong> {plan.unit}
                </p>
                <p className="plan__note">{plan.note}</p>
                <ul>
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <a className={`plan__cta ${plan.featured ? 'plan__cta--light' : ''}`} href={href}>
                  {plan.cta}
                </a>
              </Reveal>
            ))}
          </div>
          <p className="plans__foot">
            How the trial works: track on your own for free. The first time you invite someone, Clovars
            offers 14 days of Team for free. Clovars is also open source (MIT), so you can{' '}
            <a href={REPO}>host it yourself</a>.
          </p>
        </section>

        <section className="block">
          <SplitText lines={['Installing takes', 'about a minute.']} />
          <div>
            <ol className="steps">
              <Reveal as="li">
                  <strong>Download the installer</strong> and open it.
                </Reveal>
              <Reveal as="li" delay={0.1}>
                  <strong>Windows may say &quot;Windows protected your PC&quot;.</strong> Click More info, then Run
                  anyway. The installer isn&apos;t code-signed yet, so Windows doesn&apos;t know it.
                </Reveal>
              <Reveal as="li" delay={0.2}>
                  <strong>Finish the setup.</strong> Clovars opens and updates itself from then on.
                </Reveal>
            </ol>
            {latest?.setup.digest && (
              <Reveal delay={0.3}>
                <p className="hash">
                  SHA-256 of {latest.setup.name}
                  <code>{latest.setup.digest.replace(/^sha256:/, '')}</code>
                </p>
              </Reveal>
            )}
          </div>
        </section>

        <GrowOnScroll className="final">
          <SplitText lines={['Start the clock.', 'Free to start.']} />
          {download}
          {version && <WhatsNew version={version} />}
        </GrowOnScroll>
      </main>

      <footer className="footer">
        <span>Made by Dynamic Vars. Open source under MIT.</span>
        <a href={`${REPO}/issues`}>Found a bug? Open an issue</a>
      </footer>
    </TimerProvider>
  )
}
