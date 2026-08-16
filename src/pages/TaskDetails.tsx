import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeftIcon, CalendarIcon, FileTextIcon, MessageCircle, SendIcon } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectProjects } from '../features/workspace/selectors'
import { formatDate, isOverdue } from '../domain/dates'
import { priorityTone, projectStatusTone, taskStatusTone, taskTypeTone } from '../domain/styles'
import { PROJECT_STATUS_LABELS, TASK_STATUS_LABELS } from '../domain/constants'
import type { Comment } from '../domain/types'
import { useCurrentUser } from '../hooks/useCurrentUser'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ProgressBar from '../components/ui/ProgressBar'

const TaskDetails = () => {
    const [searchParams] = useSearchParams()
    const projectId = searchParams.get('projectId')
    const taskId = searchParams.get('taskId')

    const user = useCurrentUser()
    const projects = useAppSelector(selectProjects)

    // Looked up during render instead of copied into state by an effect. This
    // also removes the "stuck on Loading…" state (BUG-07) that the old effect
    // produced when it returned early without clearing its loading flag.
    const project = projects.find((p) => p.id === projectId)
    const task = project?.tasks.find((t) => t.id === taskId)

    const [postedComments, setPostedComments] = useState<Comment[]>([])
    const [newComment, setNewComment] = useState('')

    // Comments that shipped with the task were never rendered before — the page
    // only ever showed the ones posted in the current session. Ones posted here
    // are still session-only; there is no comment action on the slice yet.
    const comments = useMemo(
        () => [...(task?.comments ?? []), ...postedComments],
        [task?.comments, postedComments]
    )

    const handleAddComment = () => {
        const content = newComment.trim()
        if (!content) return

        setPostedComments((prev) => [
            ...prev,
            {
                id: `local_${Date.now()}`,
                user: { id: user.id, name: user.fullName, image: user.image },
                content,
                createdAt: new Date().toISOString(),
            },
        ])
        setNewComment('')
        toast.success('Comment added')
    }

    if (!task) {
        return (
            <EmptyState
                icon={FileTextIcon}
                title="Task not found"
                description="It may have been deleted, or the link is out of date."
                action={
                    <Link to="/projects">
                        <Button variant="primary">Back to Projects</Button>
                    </Link>
                }
            />
        )
    }

    const overdue = isOverdue(task)

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {project && (
                <Link
                    to={`/projectsDetail?id=${project.id}&tab=tasks`}
                    className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-accent"
                >
                    <ArrowLeftIcon className="size-4" />
                    {project.name}
                </Link>
            )}

            <div className="grid gap-6 lg:grid-cols-3 items-start">
                {/* Task + project info */}
                <div className="space-y-6 lg:col-span-2 lg:order-2">
                    <Card className="p-5">
                        <h1 className="text-xl font-semibold tracking-tight text-fg">{task.title}</h1>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone={taskStatusTone[task.status]}>
                                {TASK_STATUS_LABELS[task.status] ?? task.status}
                            </Badge>
                            <Badge tone={taskTypeTone[task.type]}>{task.type}</Badge>
                            <Badge tone={priorityTone[task.priority]}>{task.priority} priority</Badge>
                        </div>

                        {task.description && (
                            <p className="mt-4 text-sm leading-relaxed text-fg-muted">{task.description}</p>
                        )}

                        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
                            <div>
                                <p className="mb-1.5 text-xs text-fg-subtle">Assignee</p>
                                <span className="flex items-center gap-2 text-fg">
                                    <Avatar src={task.assignee?.image} name={task.assignee?.name} size="size-6" />
                                    {task.assignee?.name || 'Unassigned'}
                                </span>
                            </div>
                            <div>
                                <p className="mb-1.5 text-xs text-fg-subtle">Due date</p>
                                <span
                                    className={`flex items-center gap-2 ${overdue ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-fg'}`}
                                >
                                    <CalendarIcon className="size-4" />
                                    {formatDate(task.due_date, 'd MMM yyyy')}
                                    {overdue && <Badge tone="danger" size="xs">Overdue</Badge>}
                                </span>
                            </div>
                        </div>
                    </Card>

                    {project && (
                        <Card className="p-5">
                            <div className="mb-4 flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs text-fg-subtle">Project</p>
                                    <h2 className="mt-0.5 font-semibold text-fg">{project.name}</h2>
                                </div>
                                <Badge tone={projectStatusTone[project.status]}>
                                    {PROJECT_STATUS_LABELS[project.status]}
                                </Badge>
                            </div>

                            <div className="mb-4 flex items-center gap-3">
                                <ProgressBar value={project.progress} className="flex-1" />
                                <span className="text-xs tabular-nums text-fg-muted">{project.progress}%</span>
                            </div>

                            <dl className="grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
                                <div>
                                    <dt className="text-fg-subtle">Started</dt>
                                    <dd className="mt-0.5 text-fg">{formatDate(project.start_date, 'd MMM yyyy')}</dd>
                                </div>
                                <div>
                                    <dt className="text-fg-subtle">Priority</dt>
                                    <dd className="mt-0.5 text-fg capitalize">{project.priority.toLowerCase()}</dd>
                                </div>
                            </dl>
                        </Card>
                    )}
                </div>

                {/* Discussion */}
                <Card className="flex flex-col overflow-hidden lg:order-1 lg:h-[70vh]">
                    <div className="flex items-center gap-2 border-b border-line px-5 py-4">
                        <MessageCircle className="size-4 text-fg-muted" />
                        <h2 className="text-sm font-semibold text-fg">Discussion</h2>
                        <span className="rounded-chip bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-fg-muted">
                            {comments.length}
                        </span>
                    </div>

                    <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
                        {comments.length === 0 ? (
                            <p className="py-8 text-center text-sm text-fg-subtle">No comments yet. Be the first.</p>
                        ) : (
                            comments.map((comment) => {
                                const isMine = comment.user.id === user.id

                                return (
                                    <div
                                        key={comment.id}
                                        className={`max-w-[90%] rounded-card border border-line p-3 ${isMine ? 'ml-auto bg-accent-soft' : 'bg-surface-2'}`}
                                    >
                                        <div className="mb-1.5 flex items-center gap-2 text-xs">
                                            <Avatar
                                                src={comment.user.image}
                                                name={comment.user.name}
                                                size="size-5"
                                            />
                                            <span className="font-medium text-fg">{comment.user.name}</span>
                                            <span className="text-fg-subtle">
                                                {formatDate(comment.createdAt, 'd MMM, HH:mm')}
                                            </span>
                                        </div>
                                        <p className="text-sm text-fg">{comment.content}</p>
                                    </div>
                                )
                            })
                        )}
                    </div>

                    <div className="flex items-end gap-2 border-t border-line p-3">
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            onKeyDown={(e) => {
                                // Enter sends; Shift+Enter inserts a newline.
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    handleAddComment()
                                }
                            }}
                            placeholder="Write a comment…"
                            aria-label="Write a comment"
                            rows={2}
                            className="flex-1 resize-none rounded-control border border-line bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                        />
                        <Button
                            variant="primary"
                            size="icon"
                            aria-label="Post comment"
                            icon={SendIcon}
                            disabled={!newComment.trim()}
                            onClick={handleAddComment}
                        />
                    </div>
                </Card>
            </div>
        </div>
    )
}

export default TaskDetails
