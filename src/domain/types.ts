/**
 * Domain model.
 *
 * Mirrors `src/assets/schema.prisma`, including the relations that the local
 * dummy data embeds (`workspace.owner`, `task.assignee`, `member.user`, …).
 * Dates arrive as ISO strings because the data is JSON, not Prisma output.
 */

export const WORKSPACE_ROLES = ['ADMIN', 'MEMBER'] as const
export const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'] as const
export const TASK_TYPES = ['TASK', 'BUG', 'FEATURE', 'IMPROVEMENT', 'OTHER'] as const
export const PROJECT_STATUSES = ['ACTIVE', 'PLANNING', 'COMPLETED', 'ON_HOLD', 'CANCELLED'] as const
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const

export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number]
export type TaskStatus = (typeof TASK_STATUSES)[number]
export type TaskType = (typeof TASK_TYPES)[number]
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]
export type Priority = (typeof PRIORITIES)[number]

/** ISO-8601 timestamp, e.g. `2025-10-13T08:04:04.084Z`. */
export type ISODateString = string

export interface User {
    id: string
    name: string
    email: string
    image: string
    createdAt: ISODateString
    updatedAt: ISODateString
}

export interface Comment {
    id: string | number
    content: string
    user: Pick<User, 'id' | 'name' | 'image'>
    createdAt: ISODateString | Date
}

export interface Task {
    id: string
    projectId: string
    title: string
    description: string | null
    status: TaskStatus
    type: TaskType
    priority: Priority
    assigneeId: string
    due_date: ISODateString
    createdAt: ISODateString
    updatedAt: ISODateString
    assignee?: User
    comments: Comment[]
}

export interface ProjectMember {
    id: string
    userId: string
    projectId: string
    user: User
}

export interface Project {
    id: string
    name: string
    description: string | null
    priority: Priority
    status: ProjectStatus
    start_date: ISODateString
    end_date: ISODateString
    /** User id of the project lead — `Project.team_lead` in the Prisma schema. */
    team_lead: string
    workspaceId: string
    progress: number
    createdAt: ISODateString
    updatedAt: ISODateString
    tasks: Task[]
    members: ProjectMember[]
}

export interface WorkspaceMember {
    id: string
    userId: string
    workspaceId: string
    message: string
    role: WorkspaceRole
    user: User
}

export interface Workspace {
    id: string
    name: string
    slug: string
    description: string | null
    settings: Record<string, unknown>
    ownerId: string
    image_url: string
    createdAt: ISODateString
    updatedAt: ISODateString
    members: WorkspaceMember[]
    projects: Project[]
    owner: User
}
