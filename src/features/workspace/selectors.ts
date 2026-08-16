/**
 * Memoised reads of the workspace slice.
 *
 * Five components each rebuilt "every task in the workspace" with their own
 * `useState` + `useEffect` pair. `createSelector` computes it once and reuses
 * the result until the workspace actually changes.
 */
import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'
import { activeProjects, flattenWorkspaceTasks } from '../../domain/tasks'
import type { Project, Task, WorkspaceMember } from '../../domain/types'

export const selectWorkspaces = (state: RootState) => state.workspace.workspaces
export const selectCurrentWorkspace = (state: RootState) => state.workspace.currentWorkspace
export const selectWorkspaceLoading = (state: RootState) => state.workspace.loading

const EMPTY_PROJECTS: Project[] = []
const EMPTY_MEMBERS: WorkspaceMember[] = []

/** Projects of the current workspace — a stable empty array when there is none. */
export const selectProjects = createSelector(
    [selectCurrentWorkspace],
    (workspace): Project[] => workspace?.projects ?? EMPTY_PROJECTS
)

export const selectWorkspaceMembers = createSelector(
    [selectCurrentWorkspace],
    (workspace): WorkspaceMember[] => workspace?.members ?? EMPTY_MEMBERS
)

/** Every task in the current workspace, flattened across projects. */
export const selectWorkspaceTasks = createSelector(
    [selectCurrentWorkspace],
    (workspace): Task[] => flattenWorkspaceTasks(workspace)
)

/** Projects that are neither COMPLETED nor CANCELLED. */
export const selectActiveProjects = createSelector([selectProjects], activeProjects)

/** Look up a single project by id. */
export const selectProjectById = (state: RootState, projectId: string | null): Project | undefined =>
    projectId ? selectProjects(state).find((project) => project.id === projectId) : undefined

/** Look up a single task within a project. */
export const selectTaskById = (
    state: RootState,
    projectId: string | null,
    taskId: string | null
): Task | undefined =>
    taskId ? selectProjectById(state, projectId)?.tasks.find((task) => task.id === taskId) : undefined
