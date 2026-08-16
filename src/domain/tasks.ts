/**
 * Pure task/project helpers.
 *
 * Each function here replaces logic that was inlined — and duplicated — inside
 * components. Keeping it framework-free makes it directly unit-testable.
 */
import { dayKey, isBeforeDate, isOverdue, toDate } from './dates'
import {
    PRIORITIES,
    TASK_STATUSES,
    TASK_TYPES,
    type Priority,
    type Project,
    type Task,
    type TaskStatus,
    type TaskType,
    type Workspace,
} from './types'

/** Every task across every project of a workspace. */
export const flattenWorkspaceTasks = (workspace: Workspace | null | undefined): Task[] =>
    workspace?.projects.flatMap((project) => project.tasks) ?? []

export interface TaskFilters {
    status?: TaskStatus | ''
    type?: TaskType | ''
    priority?: Priority | ''
    /** Assignee *name*, matching the values the filter dropdown offers. */
    assignee?: string
}

/** Empty string means "no filter", matching the `ProjectTasks` filter bar. */
export const EMPTY_TASK_FILTERS: Required<TaskFilters> = {
    status: '',
    type: '',
    priority: '',
    assignee: '',
}

export const hasActiveFilters = (filters: TaskFilters): boolean =>
    Boolean(filters.status || filters.type || filters.priority || filters.assignee)

export const filterTasks = (tasks: Task[], filters: TaskFilters): Task[] =>
    tasks.filter(
        (task) =>
            (!filters.status || task.status === filters.status) &&
            (!filters.type || task.type === filters.type) &&
            (!filters.priority || task.priority === filters.priority) &&
            (!filters.assignee || task.assignee?.name === filters.assignee)
    )

/** Distinct assignee names, in first-seen order. */
export const assigneeNames = (tasks: Task[]): string[] =>
    Array.from(new Set(tasks.map((task) => task.assignee?.name).filter((name): name is string => Boolean(name))))

export const sortByDueDateAsc = (tasks: Task[]): Task[] =>
    [...tasks].sort((a, b) => toDate(a.due_date).getTime() - toDate(b.due_date).getTime())

export const overdueTasks = (tasks: Task[], now: Date = new Date()): Task[] =>
    tasks.filter((task) => isOverdue(task, now))

/** Not-yet-due, not-done tasks, soonest first. */
export const upcomingTasks = (tasks: Task[], now: Date = new Date()): Task[] =>
    sortByDueDateAsc(
        tasks.filter((task) => task.due_date && !isBeforeDate(task.due_date, now) && task.status !== 'DONE')
    )

/** Index tasks by `yyyy-MM-dd` so a calendar can look up a day in O(1). */
export const groupTasksByDay = (tasks: Task[]): Map<string, Task[]> => {
    const byDay = new Map<string, Task[]>()
    for (const task of tasks) {
        if (!task.due_date) continue
        const key = dayKey(task.due_date)
        const bucket = byDay.get(key)
        if (bucket) bucket.push(task)
        else byDay.set(key, [task])
    }
    return byDay
}

/** Bucket tasks into one list per status, in `TASK_STATUSES` order. Empty
 *  statuses still get a (empty) bucket so the board renders all its columns. */
export const groupTasksByStatus = (tasks: Task[]): Record<TaskStatus, Task[]> => {
    const byStatus = Object.fromEntries(TASK_STATUSES.map((status) => [status, [] as Task[]])) as Record<
        TaskStatus,
        Task[]
    >

    for (const task of tasks) {
        byStatus[task.status]?.push(task)
    }

    return byStatus
}

const countBy = <T extends string>(values: readonly T[], pick: (task: Task) => T, tasks: Task[]): Record<T, number> => {
    const counts = Object.fromEntries(values.map((value) => [value, 0])) as Record<T, number>
    for (const task of tasks) {
        const key = pick(task)
        if (key in counts) counts[key] += 1
    }
    return counts
}

export interface TaskSummary {
    total: number
    completed: number
    inProgress: number
    todo: number
    overdue: number
    byStatus: Record<TaskStatus, number>
    byType: Record<TaskType, number>
    byPriority: Record<Priority, number>
    /** Percentage of tasks that are DONE, rounded — 0 when there are no tasks. */
    completionRate: number
}

/** Single pass over the task list producing everything the analytics tab needs. */
export const summarizeTasks = (tasks: Task[], now: Date = new Date()): TaskSummary => {
    const byStatus = countBy(TASK_STATUSES, (task) => task.status, tasks)
    const byType = countBy(TASK_TYPES, (task) => task.type, tasks)
    const byPriority = countBy(PRIORITIES, (task) => task.priority, tasks)
    const total = tasks.length

    return {
        total,
        completed: byStatus.DONE,
        inProgress: byStatus.IN_PROGRESS,
        todo: byStatus.TODO,
        overdue: overdueTasks(tasks, now).length,
        byStatus,
        byType,
        byPriority,
        completionRate: total ? Math.round((byStatus.DONE / total) * 100) : 0,
    }
}

export const percentage = (value: number, total: number): number =>
    total > 0 ? Math.round((value / total) * 100) : 0

/** Projects that are neither cancelled nor completed. */
export const activeProjects = (projects: Project[]): Project[] =>
    projects.filter((project) => project.status !== 'CANCELLED' && project.status !== 'COMPLETED')
