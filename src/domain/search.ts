/**
 * Workspace-wide search, backing the navbar search box.
 *
 * Pure and framework-free: it takes the projects already in the store and
 * returns ranked, grouped hits. Matching is a case-insensitive substring test —
 * the data set is a few hundred rows, so anything cleverer would be premature.
 */
import type { Project, Task, WorkspaceMember } from './types'

export type SearchResultKind = 'project' | 'task' | 'member'

export interface SearchResult {
    kind: SearchResultKind
    id: string
    title: string
    /** Secondary line: project name for a task, email for a person. */
    subtitle: string
    /** Router path this result navigates to. */
    to: string
    task?: Task
    project?: Project
}

/** Earlier matches rank higher, and a match at the start of the string wins. */
const score = (haystack: string, needle: string): number => {
    const index = haystack.toLowerCase().indexOf(needle)
    if (index === -1) return -1
    return index === 0 ? 0 : 1 + index
}

export interface SearchOptions {
    /** Maximum hits per group. */
    limit?: number
}

export const searchWorkspace = (
    query: string,
    projects: Project[],
    members: WorkspaceMember[],
    { limit = 5 }: SearchOptions = {}
): SearchResult[] => {
    const needle = query.trim().toLowerCase()
    if (needle.length === 0) return []

    const rank = <T>(items: T[], toResult: (item: T) => SearchResult | null, haystack: (item: T) => string) =>
        items
            .map((item) => ({ item, rank: score(haystack(item), needle) }))
            .filter((entry) => entry.rank !== -1)
            .sort((a, b) => a.rank - b.rank)
            .slice(0, limit)
            .map((entry) => toResult(entry.item))
            .filter((result): result is SearchResult => result !== null)

    const projectHits = rank(
        projects,
        (project) => ({
            kind: 'project',
            id: project.id,
            title: project.name,
            subtitle: project.description ?? 'No description',
            to: `/projectsDetail?id=${project.id}&tab=tasks`,
            project,
        }),
        (project) => `${project.name} ${project.description ?? ''}`
    )

    const tasksWithProject = projects.flatMap((project) => project.tasks.map((task) => ({ task, project })))

    const taskHits = rank(
        tasksWithProject,
        ({ task, project }) => ({
            kind: 'task',
            id: task.id,
            title: task.title,
            subtitle: project.name,
            to: `/taskDetails?projectId=${task.projectId}&taskId=${task.id}`,
            task,
            project,
        }),
        ({ task }) => `${task.title} ${task.description ?? ''}`
    )

    const memberHits = rank(
        members,
        (member) => ({
            kind: 'member',
            id: member.id,
            title: member.user.name,
            subtitle: member.user.email,
            to: '/team',
        }),
        (member) => `${member.user.name} ${member.user.email}`
    )

    return [...projectHits, ...taskHits, ...memberHits]
}

export const GROUP_LABELS: Record<SearchResultKind, string> = {
    project: 'Projects',
    task: 'Tasks',
    member: 'People',
}
