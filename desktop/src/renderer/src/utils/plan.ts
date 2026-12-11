import type { Workspace } from '../types/workspace'

// shortcut: upgrades are handled by email and switched on with `npm run plan` on the server.
// Replace with a checkout link once payments exist.
const UPGRADE_EMAIL = 'joenelsevellejo831@gmail.com'
export const TEAM_PRICE = '$4 per user / month'

export const TEAM_FEATURES = [
  'Invite as many teammates as you need',
  'Owner, Admin and Member roles',
  "See everyone's time in reports, grouped by member",
  "Export the whole team's time to CSV"
]

/** Days left in the trial, rounded up so the last day reads "1 day left". */
export function trialDaysLeft(trialEndsAt: string | null): number {
  if (!trialEndsAt) return 0
  return Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000))
}

export function openUpgradeEmail(workspace: Workspace): void {
  const subject = `Upgrade "${workspace.name}" to Clovars Team`
  const body = `Hi! I'd like to upgrade my workspace to the Team plan.\n\nWorkspace: ${workspace.name}\nWorkspace ID: ${workspace.id}\nNumber of people: `
  window.open(
    `mailto:${UPGRADE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  )
}
