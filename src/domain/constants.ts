/**
 * Human-readable labels and `<select>` option lists.
 *
 * Before this module every dialog and filter bar hand-wrote its own `<option>`
 * elements. The lists below reproduce what was already on screen — including
 * the places where two screens order the same enum differently. Those
 * divergences are marked; unifying them is a follow-up, not a refactor.
 */
import {
    PRIORITIES,
    PROJECT_STATUSES,
    TASK_STATUSES,
    TASK_TYPES,
    WORKSPACE_ROLES,
    type Priority,
    type ProjectStatus,
    type TaskStatus,
    type TaskType,
    type WorkspaceRole,
} from './types'

export interface SelectOption<T extends string = string> {
    label: string
    value: T | ''
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
    TODO: 'To Do',
    IN_PROGRESS: 'In Progress',
    DONE: 'Done',
}

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
    TASK: 'Task',
    BUG: 'Bug',
    FEATURE: 'Feature',
    IMPROVEMENT: 'Improvement',
    OTHER: 'Other',
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
    ACTIVE: 'Active',
    PLANNING: 'Planning',
    COMPLETED: 'Completed',
    ON_HOLD: 'On Hold',
    CANCELLED: 'Cancelled',
}

export const PRIORITY_LABELS: Record<Priority, string> = {
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
}

export const WORKSPACE_ROLE_LABELS: Record<WorkspaceRole, string> = {
    ADMIN: 'Admin',
    MEMBER: 'Member',
}

const toOptions = <T extends string>(
    values: readonly T[],
    labels: Record<T, string>
): SelectOption<T>[] => values.map((value) => ({ value, label: labels[value] }))

/* ------------------------------------------------------------------ *
 * Form options (no "all" entry)
 * ------------------------------------------------------------------ */

/** Task status — same order in `CreateTaskDialog` and the `ProjectTasks` cells. */
export const TASK_STATUS_OPTIONS = toOptions(TASK_STATUSES, TASK_STATUS_LABELS)

/** Priority — same order (low → high) in every form. */
export const PRIORITY_OPTIONS = toOptions(PRIORITIES, PRIORITY_LABELS)

/**
 * Workspace roles for the invite dialog. It previously offered Clerk-style
 * `org:member` / `org:admin` values, which are not the roles the domain model
 * uses — a member invited that way would have had an unrenderable role.
 */
export const WORKSPACE_ROLE_OPTIONS = toOptions(WORKSPACE_ROLES, WORKSPACE_ROLE_LABELS)

/** Task type as ordered by `CreateTaskDialog`: bug first, not schema order. */
export const TASK_TYPE_FORM_OPTIONS: SelectOption<TaskType>[] = [
    'BUG',
    'FEATURE',
    'TASK',
    'IMPROVEMENT',
    'OTHER',
].map((value) => ({ value: value as TaskType, label: TASK_TYPE_LABELS[value as TaskType] }))

/** Project status as ordered by `CreateProjectDialog`: planning first. */
export const PROJECT_STATUS_FORM_OPTIONS: SelectOption<ProjectStatus>[] = [
    'PLANNING',
    'ACTIVE',
    'COMPLETED',
    'ON_HOLD',
    'CANCELLED',
].map((v) => ({ value: v as ProjectStatus, label: PROJECT_STATUS_LABELS[v as ProjectStatus] }))

/** Project status as ordered by `ProjectSettings`: on-hold before completed. */
export const PROJECT_STATUS_SETTINGS_OPTIONS: SelectOption<ProjectStatus>[] = [
    'PLANNING',
    'ACTIVE',
    'ON_HOLD',
    'COMPLETED',
    'CANCELLED',
].map((v) => ({ value: v as ProjectStatus, label: PROJECT_STATUS_LABELS[v as ProjectStatus] }))

/* ------------------------------------------------------------------ *
 * Filter options
 * `ProjectTasks` uses '' for "no filter"; `Projects` uses 'ALL'.
 * ------------------------------------------------------------------ */

export const TASK_STATUS_FILTER_OPTIONS: SelectOption<TaskStatus>[] = [
    { label: 'All Statuses', value: '' },
    ...TASK_STATUS_OPTIONS,
]

/** Task type filter follows schema order (task first), unlike the form above. */
export const TASK_TYPE_FILTER_OPTIONS: SelectOption<TaskType>[] = [
    { label: 'All Types', value: '' },
    ...toOptions(TASK_TYPES, TASK_TYPE_LABELS),
]

export const PRIORITY_FILTER_OPTIONS: SelectOption<Priority>[] = [
    { label: 'All Priorities', value: '' },
    ...PRIORITY_OPTIONS,
]

/** Project status filter follows schema order (active first). */
export const PROJECT_STATUS_FILTER_OPTIONS: SelectOption<ProjectStatus | 'ALL'>[] = [
    { label: 'All Status', value: 'ALL' },
    ...toOptions(PROJECT_STATUSES, PROJECT_STATUS_LABELS),
]

/** Project priority filter is listed high → low, the reverse of the forms. */
export const PROJECT_PRIORITY_FILTER_OPTIONS: SelectOption<Priority | 'ALL'>[] = [
    { label: 'All Priority', value: 'ALL' },
    { label: 'High', value: 'HIGH' },
    { label: 'Medium', value: 'MEDIUM' },
    { label: 'Low', value: 'LOW' },
]

/** Weekday column headers for the project calendar. */
export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
