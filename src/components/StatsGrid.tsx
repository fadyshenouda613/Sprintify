import { useMemo } from 'react'
import { FolderOpen, CheckCircle, ListTodoIcon, AlertTriangle } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectProjects } from '../features/workspace/selectors'
import { isOverdue } from '../domain/dates'
import { useCurrentUser } from '../hooks/useCurrentUser'
import StatCard from './ui/StatCard'

export default function StatsGrid() {
    const projects = useAppSelector(selectProjects)
    const user = useCurrentUser()

    const stats = useMemo(() => {
        const now = new Date()
        const tasks = projects.flatMap((project) => project.tasks)

        return {
            totalProjects: projects.length,

            // BUG-06 fixed: this summed the *tasks* inside completed projects
            // while the subtitle read "of N total", where N was a project count.
            completedProjects: projects.filter((project) => project.status === 'COMPLETED').length,

            // BUG-14 fixed: counted against `currentWorkspace.owner` rather than
            // the signed-in user, so this tile disagreed with the sidebar.
            myTasks: tasks.filter((task) => task.assigneeId === user.id || task.assignee?.id === user.id).length,

            // BUG-05 fixed: the old predicate compared a string with a Date via
            // `<`, which coerces both to numbers — `Number(isoString)` is NaN, so
            // it was always false and the tile always read 0.
            overdueIssues: tasks.filter((task) => isOverdue(task, now)).length,
        }
    }, [projects, user.id])

    const statCards = [
        {
            icon: FolderOpen,
            title: 'Total Projects',
            value: stats.totalProjects,
            subtitle: stats.totalProjects === 1 ? '1 project' : `${stats.totalProjects} projects`,
            tone: 'info' as const,
        },
        {
            icon: CheckCircle,
            title: 'Completed',
            value: stats.completedProjects,
            subtitle: `of ${stats.totalProjects} total`,
            tone: 'success' as const,
        },
        {
            icon: ListTodoIcon,
            title: 'My Tasks',
            value: stats.myTasks,
            subtitle: 'assigned to me',
            tone: 'purple' as const,
        },
        {
            icon: AlertTriangle,
            title: 'Overdue',
            value: stats.overdueIssues,
            subtitle: stats.overdueIssues > 0 ? 'need attention' : 'all on track',
            tone: stats.overdueIssues > 0 ? ('danger' as const) : ('neutral' as const),
        },
    ]

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {statCards.map((card) => (
                <StatCard key={card.title} {...card} />
            ))}
        </div>
    )
}
