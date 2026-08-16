import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, AlertTriangle, User, type LucideIcon } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectWorkspaceTasks } from '../features/workspace/selectors'
import { overdueTasks } from '../domain/tasks'
import { priorityTone, type Tone } from '../domain/styles'
import { useCurrentUser } from '../hooks/useCurrentUser'
import type { Task } from '../domain/types'
import Badge from './ui/Badge'
import Card from './ui/Card'

const PREVIEW_COUNT = 3

interface SummaryCard {
    title: string
    icon: LucideIcon
    tone: Tone
    items: Task[]
}

export default function TasksSummary() {
    const tasks = useAppSelector(selectWorkspaceTasks)
    const user = useCurrentUser()
    const [expanded, setExpanded] = useState<string | null>(null)

    const summaryCards = useMemo<SummaryCard[]>(() => {
        const mine = tasks.filter((task) => task.assigneeId === user.id || task.assignee?.id === user.id)

        return [
            { title: 'My Tasks', icon: User, tone: 'success', items: mine },
            { title: 'Overdue', icon: AlertTriangle, tone: 'danger', items: overdueTasks(tasks) },
            {
                title: 'In Progress',
                icon: Clock,
                tone: 'info',
                items: tasks.filter((task) => task.status === 'IN_PROGRESS'),
            },
        ]
    }, [tasks, user.id])

    return (
        <div className="space-y-6">
            {summaryCards.map((card) => {
                const isExpanded = expanded === card.title
                const visible = isExpanded ? card.items : card.items.slice(0, PREVIEW_COUNT)

                return (
                    <Card key={card.title} className="overflow-hidden">
                        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                            <span className="rounded-control bg-surface-2 p-2">
                                <card.icon className="size-4 text-fg-muted" />
                            </span>
                            <h3 className="flex-1 text-sm font-semibold text-fg">{card.title}</h3>
                            <Badge tone={card.items.length > 0 ? card.tone : 'neutral'}>{card.items.length}</Badge>
                        </div>

                        <div className="p-3">
                            {card.items.length === 0 ? (
                                <p className="py-4 text-center text-sm text-fg-subtle">
                                    No {card.title.toLowerCase()}
                                </p>
                            ) : (
                                <div className="space-y-1.5">
                                    {visible.map((task) => (
                                        <Link
                                            key={task.id}
                                            to={`/taskDetails?projectId=${task.projectId}&taskId=${task.id}`}
                                            className="block rounded-control p-2.5 transition-colors hover:bg-surface-2"
                                        >
                                            <p className="truncate text-sm font-medium text-fg">{task.title}</p>
                                            <p className="mt-1 flex items-center gap-2 text-xs text-fg-subtle">
                                                <span className="capitalize">{task.type.toLowerCase()}</span>
                                                <Badge tone={priorityTone[task.priority]} size="xs">
                                                    {task.priority}
                                                </Badge>
                                            </p>
                                        </Link>
                                    ))}

                                    {card.items.length > PREVIEW_COUNT && (
                                        <button
                                            type="button"
                                            onClick={() => setExpanded(isExpanded ? null : card.title)}
                                            className="flex w-full items-center justify-center gap-1.5 pt-1 text-sm text-fg-muted transition-colors hover:text-accent"
                                        >
                                            {isExpanded
                                                ? 'Show less'
                                                : `View ${card.items.length - PREVIEW_COUNT} more`}
                                            <ArrowRight className="size-3" />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </Card>
                )
            })}
        </div>
    )
}
