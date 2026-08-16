import { useMemo, useState } from 'react'
import { CheckSquareIcon, ChevronRightIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { selectWorkspaceTasks } from '../features/workspace/selectors'
import { FALLBACK_TONE, taskStatusTone, toneSolid } from '../domain/styles'
import { TASK_STATUS_LABELS } from '../domain/constants'
import { useCurrentUser } from '../hooks/useCurrentUser'

function MyTasksSidebar() {
    const user = useCurrentUser()
    const tasks = useAppSelector(selectWorkspaceTasks)
    const [showMyTasks, setShowMyTasks] = useState(false)

    const myTasks = useMemo(
        () => tasks.filter((task) => task.assigneeId === user.id || task.assignee?.id === user.id),
        [tasks, user.id]
    )

    return (
        <div className="mt-6 px-3">
            <button
                type="button"
                onClick={() => setShowMyTasks((prev) => !prev)}
                aria-expanded={showMyTasks}
                className="w-full flex items-center justify-between px-3 py-2 rounded-control transition-colors hover:bg-surface-2"
            >
                <span className="flex items-center gap-2">
                    <CheckSquareIcon className="size-4 text-fg-subtle" />
                    <span className="text-sm font-medium text-fg-muted">My Tasks</span>
                    <span className="rounded-chip bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-fg-muted tabular-nums">
                        {myTasks.length}
                    </span>
                </span>
                <ChevronRightIcon
                    className={`size-3.5 text-fg-subtle transition-transform duration-200 ${showMyTasks ? 'rotate-90' : ''}`}
                />
            </button>

            {showMyTasks && (
                <div className="mt-1 space-y-0.5">
                    {myTasks.length === 0 ? (
                        <p className="px-3 py-2 text-xs text-fg-subtle text-center">No tasks assigned</p>
                    ) : (
                        myTasks.map((task) => (
                            <Link
                                key={task.id}
                                to={`/taskDetails?projectId=${task.projectId}&taskId=${task.id}`}
                                className="flex items-center gap-2.5 rounded-control px-3 py-2 transition-colors hover:bg-surface-2"
                            >
                                <span
                                    className={`size-2 flex-shrink-0 rounded-full ${toneSolid[taskStatusTone[task.status] ?? FALLBACK_TONE]}`}
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-xs font-medium text-fg-muted">
                                        {task.title}
                                    </span>
                                    <span className="block text-[10px] text-fg-subtle">
                                        {TASK_STATUS_LABELS[task.status] ?? task.status}
                                    </span>
                                </span>
                            </Link>
                        ))
                    )}
                </div>
            )}
        </div>
    )
}

export default MyTasksSidebar
