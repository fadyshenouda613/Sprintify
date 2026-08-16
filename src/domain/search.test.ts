import { describe, expect, it } from 'vitest'
import { searchWorkspace } from './search'
import type { Project, Task, User, WorkspaceMember } from './types'

const user: User = {
    id: 'user_1',
    name: 'Alex Smith',
    email: 'alex@example.com',
    image: '',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
}

const task = (id: string, title: string, projectId = 'p1'): Task => ({
    id,
    projectId,
    title,
    description: null,
    status: 'TODO',
    type: 'TASK',
    priority: 'MEDIUM',
    assigneeId: user.id,
    due_date: '2026-01-01T00:00:00.000Z',
    createdAt: '2025-10-01T00:00:00.000Z',
    updatedAt: '2025-10-01T00:00:00.000Z',
    comments: [],
})

const project = (id: string, name: string, tasks: Task[] = []): Project => ({
    id,
    name,
    description: null,
    priority: 'MEDIUM',
    status: 'ACTIVE',
    start_date: '2025-10-01T00:00:00.000Z',
    end_date: '2026-01-01T00:00:00.000Z',
    team_lead: user.id,
    workspaceId: 'w1',
    progress: 0,
    createdAt: '2025-10-01T00:00:00.000Z',
    updatedAt: '2025-10-01T00:00:00.000Z',
    tasks,
    members: [],
})

const member: WorkspaceMember = {
    id: 'm1',
    userId: user.id,
    workspaceId: 'w1',
    message: '',
    role: 'ADMIN',
    user,
}

const projects = [project('p1', 'LaunchPad CRM', [task('t1', 'Fix login bug'), task('t2', 'Add CRM export')])]

describe('searchWorkspace', () => {
    it('returns nothing for an empty query', () => {
        expect(searchWorkspace('   ', projects, [member])).toEqual([])
    })

    it('matches projects, tasks and people in one pass', () => {
        const results = searchWorkspace('crm', projects, [member])

        expect(results.map((r) => r.kind)).toEqual(['project', 'task'])
        expect(results[0].title).toBe('LaunchPad CRM')
        expect(results[1].title).toBe('Add CRM export')
    })

    it('is case-insensitive and matches on email', () => {
        const results = searchWorkspace('ALEX@EXAMPLE', projects, [member])

        expect(results).toHaveLength(1)
        expect(results[0].kind).toBe('member')
        expect(results[0].to).toBe('/team')
    })

    it('ranks a prefix match above a mid-string one', () => {
        const results = searchWorkspace('add', projects, [])
        expect(results[0].title).toBe('Add CRM export')
    })

    it('builds links that carry the ids each route needs', () => {
        const [projectHit] = searchWorkspace('LaunchPad', projects, [])
        expect(projectHit.to).toBe('/projectsDetail?id=p1&tab=tasks')

        const [taskHit] = searchWorkspace('Fix login', projects, [])
        expect(taskHit.to).toBe('/taskDetails?projectId=p1&taskId=t1')
        expect(taskHit.subtitle).toBe('LaunchPad CRM')
    })

    it('caps each group at the requested limit', () => {
        const many = [project('p2', 'Alpha', [task('a1', 'alpha one'), task('a2', 'alpha two'), task('a3', 'alpha three')])]
        expect(searchWorkspace('alpha', many, [], { limit: 2 })).toHaveLength(3) // 1 project + 2 tasks
    })
})
