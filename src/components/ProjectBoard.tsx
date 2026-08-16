import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { CalendarIcon, KanbanIcon, MoveHorizontalIcon } from 'lucide-react'
import { useAppDispatch } from '../app/hooks'
import { updateTask } from '../features/workspace/workspaceSlice'
import { formatDate, isOverdue } from '../domain/dates'
import { groupTasksByStatus } from '../domain/tasks'
import { priorityTone, taskStatusTone, taskTypeTone, toneSolid, toneText } from '../domain/styles'
import { TASK_STATUS_LABELS } from '../domain/constants'
import { TASK_STATUSES, type Task, type TaskStatus } from '../domain/types'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'
import EmptyState from './ui/EmptyState'
import { TASK_TYPE_ICONS } from './ui/icons'

interface ProjectBoardProps {
    tasks: Task[]
}

/**
 * Drag-and-drop board over the task list.
 *
 * Uses the native HTML5 drag events rather than a library, so it adds no
 * dependency — but those are pointer-only, so every card also carries a
 * "Move to" control that performs the same dispatch from the keyboard.
 */
const ProjectBoard = ({ tasks }: ProjectBoardProps) => {
    const dispatch = useAppDispatch()
    const [draggedId, setDraggedId] = useState<string | null>(null)
    const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null)

    const byStatus = useMemo(() => groupTasksByStatus(tasks), [tasks])

    const moveTask = (taskId: string, status: TaskStatus) => {
        const task = tasks.find((t) => t.id === taskId)
        if (!task || task.status === status) return

        dispatch(updateTask({ ...task, status, updatedAt: new Date().toISOString() }))
        toast.success(`Moved to ${TASK_STATUS_LABELS[status]}`)
    }

    if (tasks.length === 0) {
        return (
            <EmptyState
                icon={KanbanIcon}
                title="Nothing on the board"
                description="Create a task and it will show up in the To Do column."
            />
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {TASK_STATUSES.map((status) => {
                const columnTasks = byStatus[status]
                const isTarget = dropTarget === status

                return (
                    <section
                        key={status}
                        aria-label={`${TASK_STATUS_LABELS[status]} column`}
                        onDragOver={(event) => {
                            event.preventDefault()
                            event.dataTransfer.dropEffect = 'move'
                            if (dropTarget !== status) setDropTarget(status)
                        }}
                        onDragLeave={(event) => {
                            // Ignore the events fired while crossing child nodes.
                            if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropTarget(null)
                        }}
                        onDrop={(event) => {
                            event.preventDefault()
                            const taskId = event.dataTransfer.getData('text/plain') || draggedId
                            if (taskId) moveTask(taskId, status)
                            setDropTarget(null)
                            setDraggedId(null)
                        }}
                        className={`flex flex-col rounded-card border p-3 transition-colors ${
                            isTarget ? 'border-accent bg-accent-soft' : 'border-line bg-surface-2/50'
                        }`}
                    >
                        <header className="mb-3 flex items-center gap-2 px-1">
                            <span className={`size-2 rounded-full ${toneSolid[taskStatusTone[status]]}`} />
                            <h3 className="text-sm font-semibold text-fg">{TASK_STATUS_LABELS[status]}</h3>
                            <span className="rounded-chip bg-surface px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-fg-muted ring-1 ring-line">
                                {columnTasks.length}
                            </span>
                        </header>

                        <div className="flex min-h-24 flex-col gap-2.5">
                            {columnTasks.length === 0 ? (
                                <p className="rounded-control border border-dashed border-line py-6 text-center text-xs text-fg-subtle">
                                    Drop a task here
                                </p>
                            ) : (
                                columnTasks.map((task) => (
                                    <BoardCard
                                        key={task.id}
                                        task={task}
                                        dragging={draggedId === task.id}
                                        onDragStart={(event) => {
                                            event.dataTransfer.setData('text/plain', task.id)
                                            event.dataTransfer.effectAllowed = 'move'
                                            setDraggedId(task.id)
                                        }}
                                        onDragEnd={() => {
                                            setDraggedId(null)
                                            setDropTarget(null)
                                        }}
                                        onMove={(next) => moveTask(task.id, next)}
                                    />
                                ))
                            )}
                        </div>
                    </section>
                )
            })}
        </div>
    )
}

interface BoardCardProps {
    task: Task
    dragging: boolean
    onDragStart: (event: React.DragEvent) => void
    onDragEnd: () => void
    onMove: (status: TaskStatus) => void
}

const BoardCard = ({ task, dragging, onDragStart, onDragEnd, onMove }: BoardCardProps) => {
    const Icon = TASK_TYPE_ICONS[task.type]
    const overdue = isOverdue(task)

    return (
        <article
            draggable
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            className={`rounded-control border border-line bg-surface p-3 shadow-card transition-all ${
                dragging ? 'opacity-40' : 'hover:-translate-y-0.5 hover:shadow-lift'
            }`}
        >
            <Link
                to={`/taskDetails?projectId=${task.projectId}&taskId=${task.id}`}
                className="block text-sm font-medium text-fg hover:text-accent"
            >
                {task.title}
            </Link>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {Icon && <Icon className={`size-3.5 ${toneText[taskTypeTone[task.type]]}`} aria-label={task.type} />}
                <Badge tone={priorityTone[task.priority]} size="xs">
                    {task.priority}
                </Badge>
                {task.due_date && (
                    <span
                        className={`flex items-center gap-1 text-[11px] ${overdue ? 'text-rose-600 dark:text-rose-400' : 'text-fg-subtle'}`}
                    >
                        <CalendarIcon className="size-3" />
                        {formatDate(task.due_date, 'd MMM')}
                    </span>
                )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
                <span className="flex min-w-0 items-center gap-1.5 text-xs text-fg-muted">
                    <Avatar src={task.assignee?.image} name={task.assignee?.name} size="size-5" />
                    <span className="truncate">{task.assignee?.name ?? 'Unassigned'}</span>
                </span>

                {/* Keyboard-reachable equivalent of dragging the card. */}
                <label className="flex items-center gap-1 text-fg-subtle">
                    <MoveHorizontalIcon className="size-3" aria-hidden />
                    <span className="sr-only">Move {task.title} to</span>
                    <select
                        value={task.status}
                        onChange={(event) => onMove(event.target.value as TaskStatus)}
                        className="cursor-pointer rounded border-0 bg-transparent py-0 text-[11px] text-fg-muted focus:ring-0"
                    >
                        {TASK_STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {TASK_STATUS_LABELS[status]}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
        </article>
    )
}

export default ProjectBoard
