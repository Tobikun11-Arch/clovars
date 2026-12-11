import mongoose, {Schema} from 'mongoose';

export const WORKSPACE_PLANS = ['free', 'team'] as const;

export type WorkspacePlan = (typeof WORKSPACE_PLANS)[number];

export interface WorkspaceDocument extends mongoose.Document {
  name: string;
  ownerId: string;
  plan: WorkspacePlan;
  // Set once when the 14-day Team trial starts; null means the trial was never used.
  trialEndsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const WorkspaceSchema = new Schema<WorkspaceDocument>(
  {
    name: {type: String, required: true, trim: true, maxlength: 80},
    ownerId: {type: String, required: true, index: true},
    plan: {type: String, required: true, enum: WORKSPACE_PLANS, default: 'free'},
    trialEndsAt: {type: Date, default: null}
  },
  {timestamps: true}
);

export const WorkspaceModel = mongoose.model<WorkspaceDocument>(
  'Workspace',
  WorkspaceSchema,
  'workspaces'
);
