import { describe, expect, it } from 'vitest'
import {
    fromDateInput,
    makeProject,
    makeProjectMember,
    makeTask,
    makeWorkspace,
    makeWorkspaceMember,
    nameFromEmail,
    newId,
} from './factories'
import type { ProjectMember, User, WorkspaceMember } from './types'

const user = (id: string, email: string): User => ({
    id,
    name: `User ${id}`,
    email,
    image: '',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
})

const alex = user('user_1', 'alex@example.com')
const jo = user('user_2', 'jo@example.com')

const workspaceMember = (u: User): WorkspaceMember => ({
    id: `m_${u.id}`,
    userId: u.id,
    workspaceId: 'w1',
    message: '',
    role: 'MEMBER',
    user: u,
})

const projectMember = (u: User): ProjectMember => ({ id: `pm_${u.id}`, userId: u.id, projectId: 'p1', user: u })

describe('newId', () => {
    it('returns a distinct id each time', () => {
        expect(newId()).not.toBe(newId())
    })
})

describe('fromDateInput', () => {
    it('converts a date-input value to an ISO timestamp on that local day', () => {
        const iso = fromDateInput('2026-03-14')
        expect(iso).not.toBeNull()
        const date = new Date(iso!)
        expect(date.getFullYear()).toBe(2026)
        expect(date.getMonth()).toBe(2)
        expect(date.getDate()).toBe(14)
    })

    it('returns null for an empty value', () => {
        expect(fromDateInput('')).toBeNull()
    })
})

describe('nameFromEmail', () => {
    it('title-cases the local part', () => {
        expect(nameFromEmail('jane.doe@example.com')).toBe('Jane Doe')
        expect(nameFromEmail('jane_doe@example.com')).toBe('Jane Doe')
        expect(nameFromEmail('jane-doe@example.com')).toBe('Jane Doe')
        expect(nameFromEmail('jane@example.com')).toBe('Jane')
    })
})

describe('makeProject', () => {
    const input = {
        name: '  LaunchPad  ',
        description: '  A CRM  ',
        status: 'PLANNING' as const,
        priority: 'HIGH' as const,
        start_date: '2026-01-01',
        end_date: '2026-06-01',
        team_members: ['alex@example.com', 'jo@example.com'],
        team_lead: 'jo@example.com',
        progress: 10,
        workspaceId: 'w1',
        workspaceMembers: [workspaceMember(alex), workspaceMember(jo)],
    }

    it('trims text and starts with no tasks', () => {
        const project = makeProject(input)

        expect(project.name).toBe('LaunchPad')
        expect(project.description).toBe('A CRM')
        expect(project.tasks).toEqual([])
        expect(project.workspaceId).toBe('w1')
    })

    it('resolves member emails into embedded users', () => {
        const project = makeProject(input)

        expect(project.members.map((m) => m.user.email)).toEqual(['alex@example.com', 'jo@example.com'])
        expect(project.members.every((m) => m.projectId === project.id)).toBe(true)
    })

    it('stores the lead as a user id, not an email', () => {
        expect(makeProject(input).team_lead).toBe('user_2')
    })

    it('drops emails that are not workspace members', () => {
        const project = makeProject({ ...input, team_members: ['ghost@example.com'] })
        expect(project.members).toEqual([])
    })

    it('turns an empty description into null', () => {
        expect(makeProject({ ...input, description: '   ' }).description).toBeNull()
    })
})

describe('makeTask', () => {
    const input = {
        title: '  Fix login  ',
        description: '',
        type: 'BUG' as const,
        status: 'TODO' as const,
        priority: 'HIGH' as const,
        assigneeId: 'user_2',
        due_date: '2026-04-01',
        projectId: 'p1',
        projectMembers: [projectMember(alex), projectMember(jo)],
    }

    it('embeds the assignee relation so the task renders with an avatar', () => {
        const task = makeTask(input)

        expect(task.assigneeId).toBe('user_2')
        expect(task.assignee?.email).toBe('jo@example.com')
    })

    it('leaves the assignee undefined when unassigned', () => {
        expect(makeTask({ ...input, assigneeId: '' }).assignee).toBeUndefined()
    })

    it('trims the title and nulls an empty description', () => {
        const task = makeTask(input)
        expect(task.title).toBe('Fix login')
        expect(task.description).toBeNull()
    })

    it('falls back to now when no due date is given', () => {
        expect(makeTask({ ...input, due_date: '' }).due_date).not.toBe('')
    })
})

describe('makeWorkspaceMember', () => {
    it('synthesises a user from the invited email', () => {
        const member = makeWorkspaceMember('New.Person@Example.com', 'ADMIN', 'w1')

        expect(member.user.email).toBe('new.person@example.com')
        expect(member.user.name).toBe('New Person')
        expect(member.role).toBe('ADMIN')
        expect(member.userId).toBe(member.user.id)
    })
})

describe('makeProjectMember', () => {
    it('links an existing user to a project', () => {
        const member = makeProjectMember(alex, 'p9')

        expect(member.projectId).toBe('p9')
        expect(member.userId).toBe('user_1')
        expect(member.user).toBe(alex)
    })
})

describe('makeWorkspace', () => {
    it('slugifies the name and seeds the owner as an admin member', () => {
        const workspace = makeWorkspace({
            name: '  Acme Corp!  ',
            description: '',
            owner: alex,
            image_url: 'img.png',
        })

        expect(workspace.name).toBe('Acme Corp!')
        expect(workspace.slug).toBe('acme-corp')
        expect(workspace.description).toBeNull()
        expect(workspace.ownerId).toBe('user_1')
        expect(workspace.members).toHaveLength(1)
        expect(workspace.members[0].role).toBe('ADMIN')
        expect(workspace.projects).toEqual([])
    })
})
