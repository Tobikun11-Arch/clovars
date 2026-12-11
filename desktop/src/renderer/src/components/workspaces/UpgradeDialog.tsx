import { useState } from 'react'
import type { Workspace } from '../../types/workspace'
import { Button, Modal } from '../ui'
import { TEAM_FEATURES, TEAM_PRICE, openUpgradeEmail, trialDaysLeft } from '../../utils/plan'

interface UpgradeDialogProps {
  open: boolean
  workspace: Workspace
  onClose: () => void
  onStartTrial: () => Promise<void>
}

/** Shown when someone tries to invite without Team: offers the free trial, or the upgrade once it's used. */
export function UpgradeDialog({
  open,
  workspace,
  onClose,
  onStartTrial
}: UpgradeDialogProps): React.JSX.Element {
  const [starting, setStarting] = useState(false)
  const trialAvailable = workspace.billing?.trialAvailable ?? false

  async function handleStartTrial(): Promise<void> {
    setStarting(true)
    try {
      await onStartTrial()
    } finally {
      setStarting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={trialAvailable ? 'Bring your team in' : 'Your Team trial has ended'}
      description={
        trialAvailable
          ? 'Inviting teammates is part of Clovars Team. Try it free for 14 days, no card needed.'
          : "Upgrade to keep inviting teammates and seeing everyone's time. Nothing has been deleted."
      }
      footer={
        <>
          <Button variant="ghost" disabled={starting} onClick={onClose}>
            Not now
          </Button>
          {trialAvailable ? (
            <Button variant="primary" loading={starting} onClick={() => void handleStartTrial()}>
              Start 14-day free trial
            </Button>
          ) : (
            <Button variant="primary" onClick={() => openUpgradeEmail(workspace)}>
              Upgrade to Team
            </Button>
          )}
        </>
      }
    >
      <ul className="plan-features">
        {TEAM_FEATURES.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <p className="plan-price">
        <strong>{TEAM_PRICE}</strong>, or $3 billed yearly.
        {trialAvailable &&
          ' When the trial ends, invites and team reports pause until you upgrade.'}
      </p>
    </Modal>
  )
}

/** Trial countdown, or a note that the trial ended. Nothing for Team workspaces or unused trials. */
export function PlanBanner({ workspace }: { workspace: Workspace }): React.JSX.Element | null {
  const billing = workspace.billing
  if (!billing || billing.plan === 'team' || billing.trialAvailable) return null

  const days = trialDaysLeft(billing.trialEndsAt)
  return (
    <div className="plan-banner" role="status">
      <span>
        {billing.onTrial ? (
          <>
            <strong>Team trial:</strong> {days} {days === 1 ? 'day' : 'days'} left. After that,
            invites and team reports pause until you upgrade.
          </>
        ) : (
          <>
            <strong>Your Team trial has ended.</strong> Invites and team reports are paused. Your
            data is safe.
          </>
        )}
      </span>
      <Button size="sm" variant="primary" onClick={() => openUpgradeEmail(workspace)}>
        Upgrade, {TEAM_PRICE}
      </Button>
    </div>
  )
}
