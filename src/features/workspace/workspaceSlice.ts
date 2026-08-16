import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { dummyWorkspaces } from '../../assets/assets'
import type { Project, ProjectMember, Task, Workspace, WorkspaceMember } from '../../domain/types'

export interface WorkspaceState {
    workspaces: Workspace[]
    currentWorkspace: Workspace | null
    loading: boolean
}

/**
 * NOTE (BUG-02, see docs/AUDIT.md): the workspace tree is stored twice — once
 * in `workspaces` and again in `currentWorkspace`, which starts out as the
 * *same object* as `workspaces[1]`. Every reducer therefore has to hand-sync
 * both copies. Still true; collapsing it onto a `currentWorkspaceId` plus a
 * selector is tracked separately. The reducers below all sync both copies, and
 * `mutateCurrentProject` exists so no new reducer can forget to.
 */
const initialState: WorkspaceState = {
    workspaces: dummyWorkspaces,
    currentWorkspace: dummyWorkspaces[1] ?? null,
    loading: false,
}

/**
 * Applies `mutate` to one project in `currentWorkspace` *and* to the matching
 * project in the `workspaces` copy. `deleteTask` used to hand-roll this and got
 * the second half wrong (BUG-04), so the two copies drifted and deleted tasks
 * came back on reload.
 */
const mutateCurrentProject = (
    state: WorkspaceState,
    projectId: string,
    mutate: (project: Project) => Project
): void => {
    if (!state.currentWorkspace) return
    const currentId = state.currentWorkspace.id

    state.currentWorkspace.projects = state.currentWorkspace.projects.map((project) =>
        project.id === projectId ? mutate(project) : project
    )

    state.workspaces = state.workspaces.map((workspace) =>
        workspace.id === currentId
            ? {
                  ...workspace,
                  projects: workspace.projects.map((project) =>
                      project.id === projectId ? mutate(project) : project
                  ),
              }
            : workspace
    )
}

const workspaceSlice = createSlice({
    name: 'workspace',
    initialState,
    reducers: {
        setWorkspaces: (state, action: PayloadAction<Workspace[]>) => {
            state.workspaces = action.payload
        },

        setCurrentWorkspace: (state, action: PayloadAction<string>) => {
            state.currentWorkspace = state.workspaces.find((w) => w.id === action.payload) ?? null
        },

        addWorkspace: (state, action: PayloadAction<Workspace>) => {
            state.workspaces.push(action.payload)

            // Switch to the workspace that was just created.
            if (state.currentWorkspace?.id !== action.payload.id) {
                state.currentWorkspace = action.payload
            }
        },

        updateWorkspace: (state, action: PayloadAction<Workspace>) => {
            state.workspaces = state.workspaces.map((w) => (w.id === action.payload.id ? action.payload : w))

            if (state.currentWorkspace?.id === action.payload.id) {
                state.currentWorkspace = action.payload
            }
        },

        deleteWorkspace: (state, action: PayloadAction<string>) => {
            state.workspaces = state.workspaces.filter((w) => w.id !== action.payload)

            if (state.currentWorkspace?.id === action.payload) {
                state.currentWorkspace = state.workspaces[0] ?? null
            }
        },

        /** Adds a member to the current workspace. */
        addWorkspaceMember: (state, action: PayloadAction<WorkspaceMember>) => {
            if (!state.currentWorkspace) return
            const currentId = state.currentWorkspace.id

            state.currentWorkspace.members.push(action.payload)
            state.workspaces = state.workspaces.map((w) =>
                w.id === currentId ? { ...w, members: w.members.concat(action.payload) } : w
            )
        },

        addProject: (state, action: PayloadAction<Project>) => {
            if (!state.currentWorkspace) return
            const currentId = state.currentWorkspace.id

            state.currentWorkspace.projects.push(action.payload)
            state.workspaces = state.workspaces.map((w) =>
                w.id === currentId ? { ...w, projects: w.projects.concat(action.payload) } : w
            )
        },

        /** Replaces a project's own fields; its tasks and members are preserved. */
        updateProject: (
            state,
            action: PayloadAction<Omit<Project, 'tasks' | 'members'> & Partial<Pick<Project, 'tasks' | 'members'>>>
        ) => {
            const { tasks, members, ...fields } = action.payload

            mutateCurrentProject(state, fields.id, (project) => ({
                ...project,
                ...fields,
                tasks: tasks ?? project.tasks,
                members: members ?? project.members,
                updatedAt: new Date().toISOString(),
            }))
        },

        addProjectMember: (state, action: PayloadAction<{ projectId: string; member: ProjectMember }>) => {
            mutateCurrentProject(state, action.payload.projectId, (project) => ({
                ...project,
                members: project.members.concat(action.payload.member),
            }))
        },

        addTask: (state, action: PayloadAction<Task>) => {
            mutateCurrentProject(state, action.payload.projectId, (project) => ({
                ...project,
                tasks: project.tasks.concat(action.payload),
            }))
        },

        updateTask: (state, action: PayloadAction<Task>) => {
            mutateCurrentProject(state, action.payload.projectId, (project) => ({
                ...project,
                tasks: project.tasks.map((task) => (task.id === action.payload.id ? action.payload : task)),
            }))
        },

        /**
         * BUG-04 fixed: the payload now names the project the tasks belong to,
         * so only that project is touched and both copies of the tree stay in
         * sync. Previously the first pass stripped the ids from *every* project
         * and the second read `.projectId` off an array (undefined), leaving the
         * persisted `workspaces` copy holding the deleted tasks.
         */
        deleteTask: (state, action: PayloadAction<{ projectId: string; taskIds: string[] }>) => {
            const { projectId, taskIds } = action.payload

            mutateCurrentProject(state, projectId, (project) => ({
                ...project,
                tasks: project.tasks.filter((task) => !taskIds.includes(task.id)),
            }))
        },
    },
})

export const {
    setWorkspaces,
    setCurrentWorkspace,
    addWorkspace,
    updateWorkspace,
    deleteWorkspace,
    addWorkspaceMember,
    addProject,
    updateProject,
    addProjectMember,
    addTask,
    updateTask,
    deleteTask,
} = workspaceSlice.actions

export default workspaceSlice.reducer
