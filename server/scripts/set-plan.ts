// Manage workspace plans by hand until there's a payment system.
//
//   npm run plan -- <workspaceId> team        after a customer pays
//   npm run plan -- <workspaceId> free        if they stop paying
//   npm run plan -- trial-existing-teams      once, when this feature first deploys
//
// trial-existing-teams gives every free workspace that already has teammates and never had a
// trial a fresh 14-day trial, so existing teams aren't locked out the moment plans go live.
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {WorkspaceModel, WORKSPACE_PLANS, WorkspacePlan} from '../api/models/Workspace.model';
import {MembershipModel} from '../api/models/Membership.model';
import {TRIAL_DAYS} from '../api/services/billing.service';

dotenv.config();

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not defined in .env');
  const [first, second] = process.argv.slice(2);

  await mongoose.connect(uri);
  try {
    if (first === 'trial-existing-teams') {
      const teams = await MembershipModel.aggregate<{_id: string}>([
        {$group: {_id: '$workspaceId', members: {$sum: 1}}},
        {$match: {members: {$gt: 1}}}
      ]);
      const trialEndsAt = new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
      const result = await WorkspaceModel.updateMany(
        {_id: {$in: teams.map(t => t._id)}, plan: {$ne: 'team'}, trialEndsAt: null},
        {$set: {trialEndsAt}}
      );
      console.log(`Started a ${TRIAL_DAYS}-day trial for ${result.modifiedCount} existing team workspace(s).`);
      return;
    }

    if (!first || !WORKSPACE_PLANS.includes(second as WorkspacePlan)) {
      throw new Error('Usage: npm run plan -- <workspaceId> team|free   or   npm run plan -- trial-existing-teams');
    }

    const workspace = await WorkspaceModel.findByIdAndUpdate(first, {$set: {plan: second}}, {new: true});
    if (!workspace) throw new Error(`No workspace with id ${first}`);
    console.log(`"${workspace.name}" is now on the ${workspace.plan} plan.`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
