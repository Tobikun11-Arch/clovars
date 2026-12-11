import {WorkspaceModel, WorkspaceDocument, WorkspacePlan} from '../models/Workspace.model';

export const workspaceRepository = {
  create: (data: {name: string; ownerId: string}): Promise<WorkspaceDocument> =>
    WorkspaceModel.create(data),

  findById: (id: string): Promise<WorkspaceDocument | null> =>
    WorkspaceModel.findById(id).exec(),

  findByNameForOwner: (name: string, ownerId: string): Promise<WorkspaceDocument | null> =>
    WorkspaceModel.findOne({name, ownerId}).exec(),

  // Only matches a non-Team workspace that never had a trial, so a trial can't be started twice.
  // Workspaces created before plans existed have no plan field, hence $ne rather than 'free'.
  startTrial: async (id: string, trialEndsAt: Date): Promise<boolean> => {
    const result = await WorkspaceModel.updateOne(
      {_id: id, plan: {$ne: 'team'}, trialEndsAt: null},
      {$set: {trialEndsAt}}
    ).exec();
    return result.modifiedCount === 1;
  },

  setPlan: (id: string, plan: WorkspacePlan): Promise<unknown> =>
    WorkspaceModel.updateOne({_id: id}, {$set: {plan}}).exec(),

  updateName: (id: string, name: string): Promise<unknown> =>
    WorkspaceModel.updateOne({_id: id}, {$set: {name}}).exec(),

  delete: (id: string): Promise<unknown> => WorkspaceModel.deleteOne({_id: id}).exec()
};
