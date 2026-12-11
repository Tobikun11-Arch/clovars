// "What's new" notes for people who use Clovars, not developers: say what changed for them, in plain words.
// Add the next version here before releasing it. A version only shows on the site once it is published on GitHub.
export const CHANGELOG: { version: string; date: string; changes: string[] }[] = [
  {
    version: '1.0.10',
    date: 'December 2026',
    changes: [
      'New Team plan: invite your teammates and see everyone’s time in reports.',
      'The first time you invite someone, you can try Team free for 14 days. No card needed.',
      'Tracking your own time stays free.'
    ]
  },
  {
    version: '1.0.9',
    date: 'December 2026',
    changes: [
      'The timer pauses itself after 10 minutes without keyboard or mouse use, so breaks don’t get tracked.',
      'Team members now show their profile photos instead of initials, including in reports grouped by member.',
      'Reports open on today, and days are counted in your own time zone.',
      'The mini timer hides while the main window is open.'
    ]
  },
  {
    version: '1.0.8',
    date: 'November 2026',
    changes: [
      'Resetting your password now checks your code first, before asking for a new password.',
      'The mini timer icon no longer grows each time you drag it.',
      'Text is easier to read, with stronger contrast.'
    ]
  },
  {
    version: '1.0.7',
    date: 'November 2026',
    changes: ['Fixed the layout of the navigation menu.']
  },
  {
    version: '1.0.6',
    date: 'November 2026',
    changes: ['Automatic updates now download and install correctly.']
  }
]

const parts = (v: string) => v.split('.').map(Number)

/** True when version a is the same as or older than version b (e.g. "1.0.8" <= "1.0.10"). */
export function isReleased(a: string, b: string) {
  const [x, y] = [parts(a), parts(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i]
  return true
}
