import { memo, useCallback, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { CalendarIcon, Trash, XIcon } from 'lucide-react'
import { useAppDispatch } from '../app/hooks'
import { deleteTask, updateTask } from '../features/workspace/workspaceSlice'
import { formatDate, isOverdue } from '../domain/dates'
import { assigneeNames, EMPTY_TASK_FILTERS, filterTasks, hasActiveFilters, type TaskFilters } from '../domain/tasks'
import { controlSurface, priorityTone, taskTypeTone, toneText } from '../domain/styles'
import {
    PRIORITY_FILTER_OPTIONS,
    TASK_STATUS_FILTER_OPTIONS,
    TASK_STATUS_OPTIONS,
    TASK_TYPE_FILTER_OPTIONS,
} from '../domain/constants'
import type { Task, TaskStatus } from '../domain/types'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'
import Button from './ui/Button'
import ConfirmDialog from './ui/ConfirmDialog'
import { TASK_TYPE_ICONS } from './ui/icons'

interface ProjectTasksProps {
    tasks: Task[]
    projectId: string
}

const ProjectTasks = ({ tasks, projectId }: ProjectTasksProps) => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const [selectedTasks, setSelectedTasks] = useState<string[]>([])
    const [filters, setFilters] = useState<TaskFilters>(EMPTY_TASK_FILTERS)
    const [confirmingDelete, setConfirmingDelete] = useState(false)

    const assigneeList = useMemo(() => assigneeNames(tasks), [tasks])
    const filteredTasks = useMemo(() => filterTasks(tasks, filters), [filters, tasks])

    // Built here rather than inline in the JSX, where the whole options object
    // was previously rebuilt once per `<select>` on every render.
    const filterSelects = useMemo(
        () => [
            { name: 'status' as const, options: TASK_STATUS_FILTER_OPTIONS },
            { name: 'type' as const, options: TASK_TYPE_FILTER_OPTIONS },
            { name: 'priority' as const, options: PRIORITY_FILTER_OPTIONS },
            {
                name: 'assignee' as const,
                options: [
                    { label: 'All Assignees', value: '' },
                    ...assigneeList.map((name) => ({ label: name, value: name })),
                ],
            },
        ],
        [assigneeList]
    )

    const handleFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = event.target
        setFilters((prev) => ({ ...prev, [name]: value }))
        // Rows that scroll out of view under a new filter should not stay selected.
        setSelectedTasks([])
    }

    const toggleTaskSelection = useCallback((taskId: string) => {
        setSelectedTasks((prev) => (prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]))
    }, [])

    // BUG-10 fixed: the header checkbox used to select the *unfiltered* `tasks`
    // while the table rendered `filteredTasks`, and its `> 1` test meant a single
    // selected row could not be cleared by clicking it.
    const allVisibleSelected = filteredTasks.length > 0 && selectedTasks.length === filteredTasks.length

    const handleStatusChange = useCallback(
        (taskId: string, newStatus: TaskStatus) => {
            const current = tasks.find((t) => t.id === taskId)
            if (!current || current.status === newStatus) return

            dispatch(updateTask({ ...current, status: newStatus, updatedAt: new Date().toISOString() }))
            toast.success('Task status updated')
        },
        [dispatch, tasks]
    )

    const handleDelete = () => {
        const count = selectedTasks.length
        dispatch(deleteTask({ projectId, taskIds: selectedTasks }))
        setSelectedTasks([])
        setConfirmingDelete(false)
        toast.success(`${count} task${count === 1 ? '' : 's'} deleted`)
    }

    return (
        <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
                {filterSelects.map(({ name, options }) => (
                    <select
                        key={name}
                        name={name}
                        value={filters[name]}
                        aria-label={`Filter by ${name}`}
                        onChange={handleFilterChange}
                        className={`${controlSurface} w-auto py-1.5 text-xs`}
                    >
                        {options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                ))}

                {hasActiveFilters(filters) && (
                    <Button variant="ghost" size="sm" icon={XIcon} onClick={() => setFilters(EMPTY_TASK_FILTERS)}>
                        Reset
                    </Button>
                )}

                {selectedTasks.length > 0 && (
                    <Button variant="danger" size="sm" icon={Trash} onClick={() => setConfirmingDelete(true)}>
                        Delete {selectedTasks.length}
                    </Button>
                )}
            </div>

            {/* Desktop/Table View */}
            <div className="hidden lg:block overflow-hidden rounded-card border border-line bg-surface shadow-card">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm text-fg">
                        <thead className="bg-surface-2 text-xs uppercase tracking-wide text-fg-subtle">
                            <tr>
                                <th scope="col" className="w-10 pl-4">
                                    <input
                                        type="checkbox"
                                        aria-label="Select all visible tasks"
                                        onChange={() =>
                                            setSelectedTasks(
                                                allVisibleSelected ? [] : filteredTasks.map((t) => t.id)
                                            )
                                        }
                                        checked={allVisibleSelected}
                                        disabled={filteredTasks.length === 0}
                                    />
                                </th>
                                <th scope="col" className="px-4 py-3 font-medium">Title</th>
                                <th scope="col" className="px-4 py-3 font-medium">Type</th>
                                <th scope="col" className="px-4 py-3 font-medium">Priority</th>
                                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                                <th scope="col" className="px-4 py-3 font-medium">Assignee</th>
                                <th scope="col" className="px-4 py-3 font-medium">Due Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {filteredTasks.length > 0 ? (
                                filteredTasks.map((task) => (
                                    <TaskRow
                                        key={task.id}
                                        task={task}
                                        selected={selectedTasks.includes(task.id)}
                                        onToggleSelect={toggleTaskSelection}
                                        onStatusChange={handleStatusChange}
                                        onOpen={() =>
                                            navigate(`/taskDetails?projectId=${task.projectId}&taskId=${task.id}`)
                                        }
                                    />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="py-10 text-center text-sm text-fg-subtle">
                                        No tasks found for the selected filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile/Card View */}
            <div className="lg:hidden flex flex-col gap-3">
                {filteredTasks.length > 0 ? (
                    filteredTasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            selected={selectedTasks.includes(task.id)}
                            onToggleSelect={toggleTaskSelection}
                            onStatusChange={handleStatusChange}
                        />
                    ))
                ) : (
                    <p className="py-8 text-center text-sm text-fg-subtle">
                        No tasks found for the selected filters.
                    </p>
                )}
            </div>

            <ConfirmDialog
                open={confirmingDelete}
                destructive
                title={`Delete ${selectedTasks.length} task${selectedTasks.length === 1 ? '' : 's'}?`}
                description="This cannot be undone."
                confirmLabel="Delete"
                onConfirm={handleDelete}
                onCancel={() => setConfirmingDelete(false)}
            />
        </div>
    )
}

interface TaskViewProps {
    task: Task
    selected: boolean
    onToggleSelect: (taskId: string) => void
    onStatusChange: (taskId: string, status: TaskStatus) => void
}

/** Status `<select>` shared by the table row and the mobile card. */
const StatusSelect = ({
    task,
    onStatusChange,
    className = '',
}: Pick<TaskViewProps, 'task' | 'onStatusChange'> & { className?: string }) => (
    <select
        name="status"
        aria-label={`Status of ${task.title}`}
        onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
        value={task.status}
        className={`${controlSurface} w-auto py-1 text-xs ${className}`}
    >
        {TASK_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
                {option.label}
            </option>
        ))}
    </select>
)

const DueDate = ({ task }: { task: Task }) => {
    const overdue = isOverdue(task)

    return (
        <span
            className={`flex items-center gap-1.5 ${overdue ? 'text-rose-600 dark:text-rose-400 font-medium' : 'text-fg-muted'}`}
            title={overdue ? 'Overdue' : undefined}
        >
            <CalendarIcon className="size-3.5" />
            {formatDate(task.due_date, 'd MMM')}
        </span>
    )
}

const TaskRow = memo(
    ({ task, selected, onToggleSelect, onStatusChange, onOpen }: TaskViewProps & { onOpen: () => void }) => {
        const Icon = TASK_TYPE_ICONS[task.type]
        const tone = taskTypeTone[task.type]

        return (
            <tr
                onClick={onOpen}
                className={`cursor-pointer transition-colors ${selected ? 'bg-accent-soft' : 'hover:bg-surface-2'}`}
            >
                <td onClick={(e) => e.stopPropagation()} className="pl-4">
                    <input
                        type="checkbox"
                        aria-label={`Select ${task.title}`}
                        onChange={() => onToggleSelect(task.id)}
                        checked={selected}
                    />
                </td>
                <td className="px-4 py-3 font-medium">{task.title}</td>
                <td className="px-4 py-3">
                    <span className={`flex items-center gap-1.5 text-xs uppercase ${toneText[tone]}`}>
                        {Icon && <Icon className="size-3.5" />}
                        {task.type}
                    </span>
                </td>
                <td className="px-4 py-3">
                    <Badge tone={priorityTone[task.priority]}>{task.priority}</Badge>
                </td>
                <td onClick={(e) => e.stopPropagation()} className="px-4 py-3">
                    <StatusSelect task={task} onStatusChange={onStatusChange} />
                </td>
                <td className="px-4 py-3">
                    <span className="flex items-center gap-2 text-fg-muted">
                        <Avatar src={task.assignee?.image} name={task.assignee?.name} />
                        {task.assignee?.name || 'Unassigned'}
                    </span>
                </td>
                <td className="px-4 py-3 text-xs">
                    <DueDate task={task} />
                </td>
            </tr>
        )
    }
)
TaskRow.displayName = 'TaskRow'

const TaskCard = memo(({ task, selected, onToggleSelect, onStatusChange }: TaskViewProps) => {
    const Icon = TASK_TYPE_ICONS[task.type]
    const tone = taskTypeTone[task.type]

    return (
        <div
            className={`rounded-card border bg-surface p-4 shadow-card transition-colors ${selected ? 'border-accent' : 'border-line'}`}
        >
            <div className="mb-3 flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-fg">{task.title}</h3>
                <input
                    type="checkbox"
                    aria-label={`Select ${task.title}`}
                    onChange={() => onToggleSelect(task.id)}
                    checked={selected}
                />
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={`flex items-center gap-1.5 text-xs uppercase ${toneText[tone]}`}>
                    {Icon && <Icon className="size-3.5" />}
                    {task.type}
                </span>
                <Badge tone={priorityTone[task.priority]}>{task.priority}</Badge>
            </div>

            <StatusSelect task={task} onStatusChange={onStatusChange} className="w-full" />

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs">
                <span className="flex items-center gap-2 text-fg-muted">
                    <Avatar src={task.assignee?.image} name={task.assignee?.name} />
                    {task.assignee?.name || 'Unassigned'}
                </span>
                <DueDate task={task} />
            </div>
        </div>
    )
})
TaskCard.displayName = 'TaskCard'

export default ProjectTasks
