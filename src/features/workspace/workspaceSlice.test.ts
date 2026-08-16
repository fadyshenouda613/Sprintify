/**
 * Reducer tests.
 *
 * These started life as characterization tests that locked in the behaviour of
 * the day, bugs included, so the TypeScript migration could not change anything
 * unnoticed. BUG-01 and BUG-04 have since been fixed, so the cases that asserted
 * the broken behaviour now assert the correct behaviour instead. BUG-02 (the
 * tree stored twice) is still open and its cases still describe the status quo.
 */
import { describe, expect, it } from 'vitest'
import reducer, {
    addProject,
    addProjectMember,
    addTask,
    addWorkspace,
    addWorkspaceMember,
    deleteTask,
    deleteWorkspace,
    setCurrentWorkspace,
    setWorkspaces,
    updateProject,
    updateTask,
    updateWorkspace,
    type WorkspaceState,
} from './workspaceSlice'
import type { Project, Task, User, Workspace } from '../../domain/types'

const user: User = {
    id: 'user_1',
    name: 'Alex',
    email: 'alex@example.com',
    image: '',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
}

const makeTask = (id: string, projectId: string, overrides: Partial<Task> = {}): Task => ({
    id,
    projectId,
    title: `Task ${id}`,
    description: null,
    status: 'TODO',
    type: 'TASK',
    priority: 'MEDIUM',
    assigneeId: user.id,
    due_date: '2025-12-01T00:00:00.000Z',
    createdAt: '2025-10-01T00:00:00.000Z',
    updatedAt: '2025-10-01T00:00:00.000Z',
    assignee: user,
    comments: [],
    ...overrides,
})

const makeProject = (id: string, tasks: Task[] = []): Project => ({
    id,
    name: `Project ${id}`,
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

const makeWorkspace = (id: string, projects: Project[] = []): Workspace => ({
    id,
    name: `Workspace ${id}`,
    slug: id,
    description: null,
    settings: {},
    ownerId: user.id,
    image_url: '',
    createdAt: '2025-10-01T00:00:00.000Z',
    updatedAt: '2025-10-01T00:00:00.000Z',
    members: [],
    projects,
    owner: user,
})

/** A state whose `currentWorkspace` is a *separate* object from `workspaces[0]`. */
const makeState = (): WorkspaceState => {
    const workspace = makeWorkspace('w1', [makeProject('p1', [makeTask('t1', 'p1')]), makeProject('p2', [makeTask('t2', 'p2')])])
    return {
        workspaces: [structuredClone(workspace)],
        currentWorkspace: structuredClone(workspace),
        loading: false,
    }
}

describe('workspace selection', () => {
    it('replaces the workspace list', () => {
        const next = reducer(makeState(), setWorkspaces([makeWorkspace('w9')]))
        expect(next.workspaces.map((w) => w.id)).toEqual(['w9'])
    })

    it('selects a workspace by id', () => {
        const next = reducer(makeState(), setCurrentWorkspace('w1'))
        expect(next.currentWorkspace?.id).toBe('w1')
    })

    it('clears the selection when the id is unknown', () => {
        const next = reducer(makeState(), setCurrentWorkspace('nope'))
        expect(next.currentWorkspace).toBeNull()
    })

    it('adds a workspace and switches to it', () => {
        const next = reducer(makeState(), addWorkspace(makeWorkspace('w2')))
        expect(next.workspaces.map((w) => w.id)).toEqual(['w1', 'w2'])
        expect(next.currentWorkspace?.id).toBe('w2')
    })

    it('updates a workspace in the list and in the current selection', () => {
        const state = makeState()
        const renamed = { ...state.workspaces[0], name: 'Renamed' }
        const next = reducer(state, updateWorkspace(renamed))

        expect(next.workspaces[0].name).toBe('Renamed')
        expect(next.currentWorkspace?.name).toBe('Renamed')
    })

    // BUG-01 (fixed): this filtered on `_id`, a field no workspace has, so the
    // predicate was always true and nothing was ever removed.
    it('deletes a workspace by id', () => {
        const state = makeState()
        state.workspaces.push(makeWorkspace('w2'))

        const next = reducer(state, deleteWorkspace('w1'))
        expect(next.workspaces.map((w) => w.id)).toEqual(['w2'])
    })

    it('falls back to another workspace when the current one is deleted', () => {
        const state = makeState()
        state.workspaces.push(makeWorkspace('w2'))

        const next = reducer(state, deleteWorkspace('w1'))
        expect(next.currentWorkspace?.id).toBe('w2')
    })

    it('adds a member to the current workspace and the list copy', () => {
        const member = {
            id: 'm1',
            userId: user.id,
            workspaceId: 'w1',
            message: '',
            role: 'MEMBER' as const,
            user,
        }
        const next = reducer(makeState(), addWorkspaceMember(member))

        expect(next.currentWorkspace?.members.map((m) => m.id)).toEqual(['m1'])
        expect(next.workspaces[0].members.map((m) => m.id)).toEqual(['m1'])
    })
})

describe('projects and tasks', () => {
    it('adds a project to the current workspace and the list copy', () => {
        const next = reducer(makeState(), addProject(makeProject('p3')))

        expect(next.currentWorkspace?.projects.map((p) => p.id)).toEqual(['p1', 'p2', 'p3'])
        expect(next.workspaces[0].projects.map((p) => p.id)).toEqual(['p1', 'p2', 'p3'])
    })

    it('adds a task to its project', () => {
        const next = reducer(makeState(), addTask(makeTask('t3', 'p1')))

        expect(next.currentWorkspace?.projects[0].tasks.map((t) => t.id)).toEqual(['t1', 't3'])
        expect(next.currentWorkspace?.projects[1].tasks.map((t) => t.id)).toEqual(['t2'])
    })

    it('updates a task in place', () => {
        const state = makeState()
        const edited = { ...state.currentWorkspace!.projects[0].tasks[0], status: 'DONE' as const }
        const next = reducer(state, updateTask(edited))

        expect(next.currentWorkspace?.projects[0].tasks[0].status).toBe('DONE')
        expect(next.workspaces[0].projects[0].tasks[0].status).toBe('DONE')
    })

    it('updates a project without disturbing its tasks or members', () => {
        const state = makeState()
        const project = state.currentWorkspace!.projects[0]

        const next = reducer(state, updateProject({ ...project, name: 'Renamed', progress: 80 }))
        const updated = next.currentWorkspace!.projects[0]

        expect(updated.name).toBe('Renamed')
        expect(updated.progress).toBe(80)
        expect(updated.tasks.map((t) => t.id)).toEqual(['t1'])
        expect(next.workspaces[0].projects[0].name).toBe('Renamed')
    })

    it('adds a member to one project only', () => {
        const member = { id: 'pm1', userId: user.id, projectId: 'p1', user }
        const next = reducer(makeState(), addProjectMember({ projectId: 'p1', member }))

        expect(next.currentWorkspace?.projects[0].members.map((m) => m.id)).toEqual(['pm1'])
        expect(next.currentWorkspace?.projects[1].members).toEqual([])
        expect(next.workspaces[0].projects[0].members.map((m) => m.id)).toEqual(['pm1'])
    })

    it('deletes the selected tasks from the current workspace', () => {
        const next = reducer(makeState(), deleteTask({ projectId: 'p1', taskIds: ['t1'] }))
        expect(next.currentWorkspace?.projects[0].tasks).toEqual([])
    })

    // BUG-04 (fixed): the first pass used to filter the ids out of *every*
    // project rather than the one they belong to.
    it('deleteTask leaves other projects alone', () => {
        const next = reducer(makeState(), deleteTask({ projectId: 'p2', taskIds: ['t2'] }))

        expect(next.currentWorkspace?.projects[0].tasks.map((t) => t.id)).toEqual(['t1'])
        expect(next.currentWorkspace?.projects[1].tasks).toEqual([])
    })

    // BUG-04 (fixed): the second pass read `.projectId` off an *array*, so it
    // was `undefined`, matched no project, and left the persisted `workspaces`
    // copy holding the deleted tasks — they came back on the next reload.
    it('deleteTask keeps the `workspaces` copy in sync', () => {
        const next = reducer(makeState(), deleteTask({ projectId: 'p1', taskIds: ['t1'] }))

        expect(next.currentWorkspace?.projects[0].tasks).toEqual([])
        expect(next.workspaces[0].projects[0].tasks).toEqual([])
    })
})

describe('BUG-02: the workspace tree is stored twice', () => {
    it('survives `currentWorkspace` and `workspaces[n]` being the same object', () => {
        // This is the shape the app actually boots with: `currentWorkspace` is
        // `dummyWorkspaces[1]` by reference. Immer hands each access path its
        // own draft over the shared base, so the `push` and the `concat` do not
        // compound — the copies stay consistent. It is a latent hazard rather
        // than a live defect: the same reducer written without Immer would
        // insert the task twice.
        const shared = makeWorkspace('w1', [makeProject('p1', [])])
        const aliased: WorkspaceState = { workspaces: [shared], currentWorkspace: shared, loading: false }

        const next = reducer(aliased, addTask(makeTask('t1', 'p1')))

        expect(next.currentWorkspace?.projects[0].tasks.map((t) => t.id)).toEqual(['t1'])
        expect(next.workspaces[0].projects[0].tasks.map((t) => t.id)).toEqual(['t1'])
    })

    it('keeps both copies in sync when they are distinct objects', () => {
        const next = reducer(makeState(), addTask(makeTask('t3', 'p1')))

        expect(next.currentWorkspace?.projects[0].tasks.map((t) => t.id)).toEqual(['t1', 't3'])
        expect(next.workspaces[0].projects[0].tasks.map((t) => t.id)).toEqual(['t1', 't3'])
    })
})
