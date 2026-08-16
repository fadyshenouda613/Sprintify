import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectWorkspaceTasks } from '../features/workspace/selectors'
import { formatDate, toDate } from '../domain/dates'
import { FALLBACK_TONE, taskStatusTone, taskTypeTone, toneText } from '../domain/styles'
import { TASK_STATUS_LABELS } from '../domain/constants'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'
import Card from './ui/Card'
import EmptyState from './ui/EmptyState'
import { TASK_TYPE_ICONS } from './ui/icons'

const INITIAL_VISIBLE = 8

const RecentActivity = () => {
    const tasks = useAppSelector(selectWorkspaceTasks)
    const [showAll, setShowAll] = useState(false)

    // This used to render *every* task in the workspace, unsorted and uncapped,
    // despite being titled "Recent Activity" (docs/AUDIT.md).
    const recent = useMemo(
        () => [...tasks].sort((a, b) => toDate(b.updatedAt).getTime() - toDate(a.updatedAt).getTime()),
        [tasks]
    )

    const visible = showAll ? recent : recent.slice(0, INITIAL_VISIBLE)

    return (
        <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="font-semibold text-fg">Recent Activity</h2>
                <span className="text-xs text-fg-subtle">Most recently updated</span>
            </div>

            {recent.length === 0 ? (
                <EmptyState icon={Clock} title="No recent activity" description="Task updates will show up here." />
            ) : (
                <>
                    <div className="divide-y divide-line">
                        {visible.map((task) => {
                            const TypeIcon = TASK_TYPE_ICONS[task.type] ?? Clock
                            const tone = taskTypeTone[task.type] ?? FALLBACK_TONE

                            return (
                                <Link
                                    key={task.id}
                                    to={`/taskDetails?projectId=${task.projectId}&taskId=${task.id}`}
                                    className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2"
                                >
                                    <span className="mt-0.5 rounded-control bg-surface-2 p-2">
                                        <TypeIcon className={`size-4 ${toneText[tone]}`} />
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-start justify-between gap-3">
                                            <span className="truncate text-sm font-medium text-fg">{task.title}</span>
                                            <Badge tone={taskStatusTone[task.status] ?? FALLBACK_TONE} size="xs">
                                                {TASK_STATUS_LABELS[task.status] ?? task.status}
                                            </Badge>
                                        </span>
                                        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-subtle">
                                            <span className="capitalize">{task.type.toLowerCase()}</span>
                                            {task.assignee && (
                                                <span className="flex items-center gap-1.5">
                                                    <Avatar
                                                        src={task.assignee.image}
                                                        name={task.assignee.name}
                                                        size="size-4"
                                                    />
                                                    {task.assignee.name}
                                                </span>
                                            )}
                                            <span>{formatDate(task.updatedAt, 'MMM d, h:mm a')}</span>
                                        </span>
                                    </span>
                                </Link>
                            )
                        })}
                    </div>

                    {recent.length > INITIAL_VISIBLE && (
                        <button
                            type="button"
                            onClick={() => setShowAll((prev) => !prev)}
                            className="w-full border-t border-line py-3 text-sm text-fg-muted transition-colors hover:bg-surface-2 hover:text-accent"
                        >
                            {showAll ? 'Show less' : `Show ${recent.length - INITIAL_VISIBLE} more`}
                        </button>
                    )}
                </>
            )}
        </Card>
    )
}

export default RecentActivity
