export type WorkspaceRole = 'owner' | 'admin' | 'member'

export interface WorkspaceBilling {
  plan: 'free' | 'team'
  trialEndsAt: string | null
  onTrial: boolean
  /** Invites and everyone's time in reports are available */
  teamActive: boolean
  /** Free workspace that has never used its 14-day trial */
  trialAvailable: boolean
}

export interface Workspace {
  id: string
  name: string
  ownerId?: string
  role: WorkspaceRole
  createdAt?: string
  billing?: WorkspaceBilling
}

export interface WorkspaceMember {
  id: string
  userId: string
  email: string
  firstName: string | null
  lastName: string | null
  role: WorkspaceRole
  joinedAt?: string
  avatarUrl?: string | null
}

export interface Invite {
  id: string
  workspaceId?: string
  workspaceName?: string
  email: string | null
  code: string
  role: 'admin' | 'member'
  status: 'pending' | 'accepted' | 'revoked'
  expiresAt?: string
  createdAt?: string
  emailSent?: boolean
}
