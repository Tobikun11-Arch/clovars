import {billingInfo, billingService} from './billing.service';
import {inviteService} from './invite.service';
import {inviteRepository} from '../repositories/invite.repository';
import {membershipRepository} from '../repositories/membership.repository';
import {workspaceRepository} from '../repositories/workspace.repository';
import type {InviteDocument} from '../models/Invite.model';
import type {WorkspaceDocument} from '../models/Workspace.model';

const NOW = Date.parse('2026-12-11T00:00:00Z');
const day = (n: number) => new Date(NOW + n * 24 * 60 * 60 * 1000);

describe('billingInfo', () => {
  it('free workspace that never had a trial: no team features, trial available', () => {
    expect(billingInfo({plan: 'free', trialEndsAt: null}, NOW)).toMatchObject({
      teamActive: false,
      onTrial: false,
      trialAvailable: true
    });
  });

  it('free workspace during its trial has team features', () => {
    expect(billingInfo({plan: 'free', trialEndsAt: day(3)}, NOW)).toMatchObject({
      teamActive: true,
      onTrial: true,
      trialAvailable: false
    });
  });

  it('free workspace after its trial ended loses team features and cannot trial again', () => {
    expect(billingInfo({plan: 'free', trialEndsAt: day(-1)}, NOW)).toMatchObject({
      teamActive: false,
      onTrial: false,
      trialAvailable: false
    });
  });

  it('team plan always has team features, trial or not', () => {
    expect(billingInfo({plan: 'team', trialEndsAt: null}, NOW).teamActive).toBe(true);
    expect(billingInfo({plan: 'team', trialEndsAt: day(-30)}, NOW)).toMatchObject({
      teamActive: true,
      onTrial: false
    });
  });

  it('workspaces saved before plans existed are treated as free with no trial used', () => {
    const legacy = {} as {plan: 'free'; trialEndsAt: null};
    expect(billingInfo(legacy, NOW)).toMatchObject({plan: 'free', trialAvailable: true});
  });
});


afterEach(() => jest.restoreAllMocks());

describe('billingService.startTrial', () => {
  it('starts a 14-day trial once', async () => {
    jest.spyOn(workspaceRepository, 'startTrial').mockResolvedValue(true);
    const billing = await billingService.startTrial('ws');
    const days = (billing.trialEndsAt!.getTime() - Date.now()) / 86_400_000;
    expect(Math.round(days)).toBe(14);
    expect(billing).toMatchObject({onTrial: true, teamActive: true, trialAvailable: false});
  });

  it('refuses a second trial', async () => {
    jest.spyOn(workspaceRepository, 'startTrial').mockResolvedValue(false);
    await expect(billingService.startTrial('ws')).rejects.toMatchObject({code: 'TRIAL_UNAVAILABLE'});
  });
});

describe('accepting an invite', () => {
  const invite = {
    id: 'inv',
    workspaceId: 'ws',
    code: 'ABCD2345',
    role: 'member',
    status: 'pending',
    email: null,
    expiresAt: new Date(Date.now() + 86_400_000)
  } as unknown as InviteDocument;
  const actor = {userId: 'u2', email: 'teammate@example.com'};

  it('is blocked once the workspace trial has ended, before any membership is created', async () => {
    jest.spyOn(inviteRepository, 'findByCode').mockResolvedValue(invite);
    jest
      .spyOn(workspaceRepository, 'findById')
      .mockResolvedValue({id: 'ws', name: 'Acme', plan: 'free', trialEndsAt: day(-1)} as unknown as WorkspaceDocument);
    const create = jest.spyOn(membershipRepository, 'create');

    await expect(inviteService.acceptInvite('ABCD2345', actor)).rejects.toMatchObject({
      code: 'TEAM_PLAN_REQUIRED'
    });
    expect(create).not.toHaveBeenCalled();
  });
});
