import { describe, expect, it } from 'vitest'
import {
    activeProjects,
    assigneeNames,
    filterTasks,
    flattenWorkspaceTasks,
    groupTasksByDay,
    groupTasksByStatus,
    hasActiveFilters,
    overdueTasks,
    percentage,
    sortByDueDateAsc,
    summarizeTasks,
    upcomingTasks,
} from './tasks'
import type { Project, Task, User, Workspace } from './types'

const NOW = new Date('2025-11-15T12:00:00.000Z')

const user = (id: string, name: string): User => ({
    id,
    name,
    email: `${name.toLowerCase()}@example.com`,
    image: '',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
})

const alex = user('user_1', 'Alex')
const jo = user('user_2', 'Jo')

const task = (overrides: Partial<Task> & Pick<Task, 'id'>): Task => ({
    projectId: 'p1',
    title: 'Task',
    description: null,
    status: 'TODO',
    type: 'TASK',
    priority: 'MEDIUM',
    assigneeId: alex.id,
    due_date: '2025-12-01T00:00:00.000Z',
    createdAt: '2025-10-01T00:00:00.000Z',
    updatedAt: '2025-10-01T00:00:00.000Z',
    assignee: alex,
    comments: [],
    ...overrides,
})

const project = (id: string, overrides: Partial<Project> = {}): Project => ({
    id,
    name: `Project ${id}`,
    description: null,
    priority: 'MEDIUM',
    status: 'ACTIVE',
    start_date: '2025-10-01T00:00:00.000Z',
    end_date: '2026-01-01T00:00:00.000Z',
    team_lead: alex.id,
    workspaceId: 'w1',
    progress: 0,
    createdAt: '2025-10-01T00:00:00.000Z',
    updatedAt: '2025-10-01T00:00:00.000Z',
    tasks: [],
    members: [],
    ...overrides,
})

describe('flattenWorkspaceTasks', () => {
    it('collects tasks across every project', () => {
        const workspace = {
            projects: [
                project('p1', { tasks: [task({ id: 't1' }), task({ id: 't2' })] }),
                project('p2', { tasks: [task({ id: 't3' })] }),
            ],
        } as Workspace

        expect(flattenWorkspaceTasks(workspace).map((t) => t.id)).toEqual(['t1', 't2', 't3'])
    })

    it('returns an empty array when there is no workspace', () => {
        expect(flattenWorkspaceTasks(null)).toEqual([])
        expect(flattenWorkspaceTasks(undefined)).toEqual([])
    })
})

describe('filterTasks', () => {
    const tasks = [
        task({ id: 't1', status: 'DONE', type: 'BUG', priority: 'HIGH', assignee: alex }),
        task({ id: 't2', status: 'TODO', type: 'TASK', priority: 'LOW', assignee: jo }),
        task({ id: 't3', status: 'TODO', type: 'BUG', priority: 'HIGH', assignee: jo }),
    ]

    it('treats an empty string as "no filter"', () => {
        expect(filterTasks(tasks, { status: '', type: '', priority: '', assignee: '' })).toHaveLength(3)
    })

    it('ANDs the active filters together', () => {
        expect(filterTasks(tasks, { status: 'TODO', type: 'BUG' }).map((t) => t.id)).toEqual(['t3'])
    })

    it('filters by assignee name', () => {
        expect(filterTasks(tasks, { assignee: 'Jo' }).map((t) => t.id)).toEqual(['t2', 't3'])
    })

    it('excludes unassigned tasks when an assignee filter is set', () => {
        const withUnassigned = [...tasks, task({ id: 't4', assignee: undefined })]
        expect(filterTasks(withUnassigned, { assignee: 'Alex' }).map((t) => t.id)).toEqual(['t1'])
    })
})

describe('hasActiveFilters', () => {
    it('is false only when every filter is empty', () => {
        expect(hasActiveFilters({ status: '', type: '', priority: '', assignee: '' })).toBe(false)
        expect(hasActiveFilters({ status: 'DONE' })).toBe(true)
    })
})

describe('assigneeNames', () => {
    it('de-duplicates and drops unassigned tasks', () => {
        const tasks = [
            task({ id: 't1', assignee: alex }),
            task({ id: 't2', assignee: jo }),
            task({ id: 't3', assignee: alex }),
            task({ id: 't4', assignee: undefined }),
        ]
        expect(assigneeNames(tasks)).toEqual(['Alex', 'Jo'])
    })
})

describe('sortByDueDateAsc', () => {
    it('sorts ascending without mutating the input', () => {
        const tasks = [
            task({ id: 'late', due_date: '2025-12-31T00:00:00.000Z' }),
            task({ id: 'early', due_date: '2025-11-01T00:00:00.000Z' }),
        ]
        expect(sortByDueDateAsc(tasks).map((t) => t.id)).toEqual(['early', 'late'])
        expect(tasks.map((t) => t.id)).toEqual(['late', 'early'])
    })
})

describe('overdueTasks / upcomingTasks', () => {
    const tasks = [
        task({ id: 'past-todo', due_date: '2025-11-01T00:00:00.000Z', status: 'TODO' }),
        task({ id: 'past-done', due_date: '2025-11-02T00:00:00.000Z', status: 'DONE' }),
        task({ id: 'future-todo', due_date: '2025-12-01T00:00:00.000Z', status: 'TODO' }),
        task({ id: 'future-done', due_date: '2025-12-02T00:00:00.000Z', status: 'DONE' }),
    ]

    it('counts only past-due tasks that are not DONE as overdue', () => {
        expect(overdueTasks(tasks, NOW).map((t) => t.id)).toEqual(['past-todo'])
    })

    it('lists future, unfinished tasks soonest-first as upcoming', () => {
        expect(upcomingTasks(tasks, NOW).map((t) => t.id)).toEqual(['future-todo'])
    })
})

describe('groupTasksByDay', () => {
    it('buckets tasks by calendar day', () => {
        const grouped = groupTasksByDay([
            task({ id: 'a', due_date: '2025-12-01T08:00:00.000Z' }),
            task({ id: 'b', due_date: '2025-12-01T20:00:00.000Z' }),
            task({ id: 'c', due_date: '2025-12-02T08:00:00.000Z' }),
        ])

        expect([...grouped.keys()]).toHaveLength(2)
        expect(grouped.get('2025-12-01')?.map((t) => t.id)).toEqual(['a', 'b'])
        expect(grouped.get('2025-12-02')?.map((t) => t.id)).toEqual(['c'])
    })
})

describe('groupTasksByStatus', () => {
    it('buckets tasks into one list per status, preserving order', () => {
        const grouped = groupTasksByStatus([
            task({ id: 'a', status: 'DONE' }),
            task({ id: 'b', status: 'TODO' }),
            task({ id: 'c', status: 'DONE' }),
        ])

        expect(grouped.TODO.map((t) => t.id)).toEqual(['b'])
        expect(grouped.DONE.map((t) => t.id)).toEqual(['a', 'c'])
    })

    it('always returns a bucket per status, so the board renders every column', () => {
        const grouped = groupTasksByStatus([])
        expect(Object.keys(grouped)).toEqual(['TODO', 'IN_PROGRESS', 'DONE'])
        expect(grouped.IN_PROGRESS).toEqual([])
    })
})

describe('summarizeTasks', () => {
    const tasks = [
        task({ id: 't1', status: 'DONE', type: 'BUG', priority: 'HIGH' }),
        task({ id: 't2', status: 'IN_PROGRESS', type: 'FEATURE', priority: 'MEDIUM' }),
        task({ id: 't3', status: 'TODO', type: 'BUG', priority: 'LOW', due_date: '2025-01-01T00:00:00.000Z' }),
        task({ id: 't4', status: 'TODO', type: 'TASK', priority: 'MEDIUM' }),
    ]

    it('counts statuses, types and priorities in one pass', () => {
        const summary = summarizeTasks(tasks, NOW)

        expect(summary.total).toBe(4)
        expect(summary.completed).toBe(1)
        expect(summary.inProgress).toBe(1)
        expect(summary.todo).toBe(2)
        expect(summary.overdue).toBe(1)
        expect(summary.byStatus).toEqual({ TODO: 2, IN_PROGRESS: 1, DONE: 1 })
        expect(summary.byType).toEqual({ TASK: 1, BUG: 2, FEATURE: 1, IMPROVEMENT: 0, OTHER: 0 })
        expect(summary.byPriority).toEqual({ LOW: 1, MEDIUM: 2, HIGH: 1 })
        expect(summary.completionRate).toBe(25)
    })

    it('reports a zero completion rate for an empty list rather than NaN', () => {
        const summary = summarizeTasks([], NOW)
        expect(summary.completionRate).toBe(0)
        expect(summary.total).toBe(0)
    })
})

describe('percentage', () => {
    it('rounds and guards against division by zero', () => {
        expect(percentage(1, 3)).toBe(33)
        expect(percentage(2, 3)).toBe(67)
        expect(percentage(5, 0)).toBe(0)
    })
})

describe('activeProjects', () => {
    it('excludes completed and cancelled projects', () => {
        const projects = [
            project('a', { status: 'ACTIVE' }),
            project('b', { status: 'PLANNING' }),
            project('c', { status: 'COMPLETED' }),
            project('d', { status: 'CANCELLED' }),
            project('e', { status: 'ON_HOLD' }),
        ]
        expect(activeProjects(projects).map((p) => p.id)).toEqual(['a', 'b', 'e'])
    })
})
