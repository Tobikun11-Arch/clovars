import {WorkspaceDocument, WorkspacePlan} from '../models/Workspace.model';
import {workspaceRepository} from '../repositories/workspace.repository';
import {ApiError} from '../utils/error';
import {ErrorCodes} from '../constants/errorCodes';

export const TRIAL_DAYS = 14;

type BillingFields = Pick<WorkspaceDocument, 'plan' | 'trialEndsAt'>;

export type BillingInfo = {
  plan: WorkspacePlan;
  trialEndsAt: Date | null;
  onTrial: boolean;
  // Team features (invites, everyone's time in reports) are available
  teamActive: boolean;
  // A free workspace that has never used its trial
  trialAvailable: boolean;
};

export function billingInfo(workspace: BillingFields, now = Date.now()): BillingInfo {
  const plan = workspace.plan ?? 'free';
  const trialEndsAt = workspace.trialEndsAt ?? null;
  const onTrial = plan === 'free' && trialEndsAt !== null && trialEndsAt.getTime() > now;

  return {
    plan,
    trialEndsAt,
    onTrial,
    teamActive: plan === 'team' || onTrial,
    trialAvailable: plan === 'free' && trialEndsAt === null
  };
}

export const billingService = {
  assertTeamActive(workspace: BillingFields): void {
    if (billingInfo(workspace).teamActive) return;

    throw new ApiError(
      402,
      ErrorCodes.TEAM_PLAN_REQUIRED,
      'This workspace needs the Team plan to add teammates'
    );
  },

  async startTrial(workspaceId: string): Promise<BillingInfo> {
    const trialEndsAt = new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
    const started = await workspaceRepository.startTrial(workspaceId, trialEndsAt);

    if (!started) {
      throw new ApiError(
        409,
        ErrorCodes.TRIAL_UNAVAILABLE,
        'This workspace has already used its free trial'
      );
    }

    return billingInfo({plan: 'free', trialEndsAt});
  }
};
