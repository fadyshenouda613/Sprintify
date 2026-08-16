import { useId, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { selectCurrentWorkspace } from '../features/workspace/selectors'
import { addTask } from '../features/workspace/workspaceSlice'
import { makeTask } from '../domain/factories'
import { formatDate, toDateInputValue } from '../domain/dates'
import { PRIORITY_OPTIONS, TASK_STATUS_OPTIONS, TASK_TYPE_FORM_OPTIONS } from '../domain/constants'
import type { Priority, TaskStatus, TaskType } from '../domain/types'
import { controlSurface } from '../domain/styles'
import Button from './ui/Button'
import Dialog from './ui/Dialog'
import Field from './ui/Field'

interface CreateTaskDialogProps {
    showCreateTask: boolean
    setShowCreateTask: (open: boolean) => void
    projectId: string
}

interface TaskFormData {
    title: string
    description: string
    type: TaskType
    status: TaskStatus
    priority: Priority
    assigneeId: string
    due_date: string
}

const INITIAL_FORM: TaskFormData = {
    title: '',
    description: '',
    type: 'TASK',
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: '',
    due_date: '',
}

export default function CreateTaskDialog({ showCreateTask, setShowCreateTask, projectId }: CreateTaskDialogProps) {
    const dispatch = useAppDispatch()
    const currentWorkspace = useAppSelector(selectCurrentWorkspace)
    const formId = useId()

    const project = currentWorkspace?.projects.find((p) => p.id === projectId)
    const teamMembers = project?.members ?? []

    const [formData, setFormData] = useState<TaskFormData>(INITIAL_FORM)

    const update = <K extends keyof TaskFormData>(key: K, value: TaskFormData[K]) =>
        setFormData((prev) => ({ ...prev, [key]: value }))

    const close = () => {
        setFormData(INITIAL_FORM)
        setShowCreateTask(false)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!projectId || !formData.title.trim()) return

        dispatch(addTask(makeTask({ ...formData, projectId, projectMembers: teamMembers })))
        toast.success('Task created')
        close()
    }

    return (
        <Dialog
            open={showCreateTask}
            onClose={close}
            title="Create new task"
            description={project?.name}
            footer={
                <>
                    <Button variant="secondary" onClick={close}>
                        Cancel
                    </Button>
                    <Button type="submit" form={formId} variant="primary" disabled={!formData.title.trim()}>
                        Create Task
                    </Button>
                </>
            }
        >
            <form id={formId} onSubmit={handleSubmit} className="space-y-4">
                <Field htmlFor="task-title" label="Title">
                    <input
                        id="task-title"
                        value={formData.title}
                        onChange={(e) => update('title', e.target.value)}
                        placeholder="Task title"
                        className={controlSurface}
                        required
                    />
                </Field>

                <Field htmlFor="task-description" label="Description">
                    <textarea
                        id="task-description"
                        value={formData.description}
                        onChange={(e) => update('description', e.target.value)}
                        placeholder="Describe the task"
                        className={`${controlSurface} h-24 resize-none`}
                    />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                    <Field htmlFor="task-type" label="Type">
                        <select
                            id="task-type"
                            value={formData.type}
                            onChange={(e) => update('type', e.target.value as TaskType)}
                            className={controlSurface}
                        >
                            {TASK_TYPE_FORM_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field htmlFor="task-priority" label="Priority">
                        <select
                            id="task-priority"
                            value={formData.priority}
                            onChange={(e) => update('priority', e.target.value as Priority)}
                            className={controlSurface}
                        >
                            {PRIORITY_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Field
                        htmlFor="task-assignee"
                        label="Assignee"
                        hint={teamMembers.length === 0 ? 'This project has no members yet.' : undefined}
                    >
                        <select
                            id="task-assignee"
                            value={formData.assigneeId}
                            onChange={(e) => update('assigneeId', e.target.value)}
                            className={controlSurface}
                        >
                            <option value="">Unassigned</option>
                            {teamMembers.map((member) => (
                                <option key={member.user.id} value={member.user.id}>
                                    {member.user.name}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field htmlFor="task-status" label="Status">
                        <select
                            id="task-status"
                            value={formData.status}
                            onChange={(e) => update('status', e.target.value as TaskStatus)}
                            className={controlSurface}
                        >
                            {TASK_STATUS_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </Field>
                </div>

                <Field
                    htmlFor="task-due-date"
                    label="Due Date"
                    hint={formData.due_date ? formatDate(formData.due_date, 'PPP') : undefined}
                >
                    <input
                        id="task-due-date"
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => update('due_date', e.target.value)}
                        min={toDateInputValue(new Date())}
                        className={controlSurface}
                    />
                </Field>
            </form>
        </Dialog>
    )
}
