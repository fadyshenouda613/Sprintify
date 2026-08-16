/**
 * Builders for the entities the create/invite dialogs produce.
 *
 * The fixture data embeds its relations (`task.assignee`, `member.user`,
 * `workspace.owner`) rather than storing only foreign keys, so anything created
 * at runtime has to embed them too or it renders without an avatar or a name.
 * Kept pure and framework-free so the dialogs stay thin and this is unit-testable.
 */
import type {
    ISODateString,
    Priority,
    Project,
    ProjectMember,
    ProjectStatus,
    Task,
    TaskStatus,
    TaskType,
    User,
    Workspace,
    WorkspaceMember,
    WorkspaceRole,
} from './types'

/**
 * `crypto.randomUUID` is unavailable over plain HTTP on some hosts and in older
 * jsdom, so fall back to a random-enough id rather than throwing.
 */
export const newId = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
    return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

const nowISO = (): ISODateString => new Date().toISOString()

/** `2026-08-16` from a date input → an ISO timestamp, or `null` when empty. */
export const fromDateInput = (value: string): ISODateString | null =>
    value ? new Date(`${value}T00:00:00`).toISOString() : null

export interface NewProjectInput {
    name: string
    description: string
    status: ProjectStatus
    priority: Priority
    start_date: string
    end_date: string
    /** Emails, as collected by the dialog's member picker. */
    team_members: string[]
    /** Email of the lead. */
    team_lead: string
    progress: number
    workspaceId: string
    /** Workspace members, used to resolve the emails above into users. */
    workspaceMembers: WorkspaceMember[]
}

export const makeProject = (input: NewProjectInput): Project => {
    const userByEmail = new Map(input.workspaceMembers.map((member) => [member.user.email, member.user]))
    const projectId = newId()
    const timestamp = nowISO()

    const members: ProjectMember[] = input.team_members
        .map((email) => userByEmail.get(email))
        .filter((user): user is User => Boolean(user))
        .map((user) => ({ id: newId(), userId: user.id, projectId, user }))

    return {
        id: projectId,
        name: input.name.trim(),
        description: input.description.trim() || null,
        priority: input.priority,
        status: input.status,
        start_date: fromDateInput(input.start_date) ?? timestamp,
        end_date: fromDateInput(input.end_date) ?? timestamp,
        team_lead: userByEmail.get(input.team_lead)?.id ?? '',
        workspaceId: input.workspaceId,
        progress: input.progress,
        createdAt: timestamp,
        updatedAt: timestamp,
        tasks: [],
        members,
    }
}

export interface NewTaskInput {
    title: string
    description: string
    type: TaskType
    status: TaskStatus
    priority: Priority
    /** User id, or '' for unassigned. */
    assigneeId: string
    due_date: string
    projectId: string
    /** Project members, used to embed the assignee relation. */
    projectMembers: ProjectMember[]
}

export const makeTask = (input: NewTaskInput): Task => {
    const assignee = input.projectMembers.find((member) => member.user.id === input.assigneeId)?.user
    const timestamp = nowISO()

    return {
        id: newId(),
        projectId: input.projectId,
        title: input.title.trim(),
        description: input.description.trim() || null,
        status: input.status,
        type: input.type,
        priority: input.priority,
        assigneeId: input.assigneeId,
        due_date: fromDateInput(input.due_date) ?? timestamp,
        createdAt: timestamp,
        updatedAt: timestamp,
        assignee,
        comments: [],
    }
}

/** "jane.doe@example.com" → "Jane Doe", for people invited by email alone. */
export const nameFromEmail = (email: string): string =>
    email
        .split('@')[0]
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ') || email

export const makeUser = (email: string): User => {
    const timestamp = nowISO()
    return {
        id: newId(),
        name: nameFromEmail(email),
        email: email.trim().toLowerCase(),
        // No upload in this build; Avatar renders an initial when src is empty.
        image: '',
        createdAt: timestamp,
        updatedAt: timestamp,
    }
}

export const makeWorkspaceMember = (email: string, role: WorkspaceRole, workspaceId: string): WorkspaceMember => {
    const user = makeUser(email)
    return { id: newId(), userId: user.id, workspaceId, message: '', role, user }
}

export const makeProjectMember = (user: User, projectId: string): ProjectMember => ({
    id: newId(),
    userId: user.id,
    projectId,
    user,
})

export interface NewWorkspaceInput {
    name: string
    description: string
    owner: User
    image_url: string
}

export const makeWorkspace = (input: NewWorkspaceInput): Workspace => {
    const timestamp = nowISO()
    const workspaceId = newId()

    return {
        id: workspaceId,
        name: input.name.trim(),
        slug: input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        description: input.description.trim() || null,
        settings: {},
        ownerId: input.owner.id,
        image_url: input.image_url,
        createdAt: timestamp,
        updatedAt: timestamp,
        members: [
            {
                id: newId(),
                userId: input.owner.id,
                workspaceId,
                message: '',
                role: 'ADMIN',
                user: input.owner,
            },
        ],
        projects: [],
        owner: input.owner,
    }
}
