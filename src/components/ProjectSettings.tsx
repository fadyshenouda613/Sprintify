import { useEffect, useId, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { Plus, Save } from 'lucide-react'
import { useAppDispatch } from '../app/hooks'
import { updateProject } from '../features/workspace/workspaceSlice'
import { fromDateInput } from '../domain/factories'
import { toDateInputValue } from '../domain/dates'
import { PRIORITY_OPTIONS, PROJECT_STATUS_SETTINGS_OPTIONS } from '../domain/constants'
import type { Priority, Project, ProjectStatus } from '../domain/types'
import AddProjectMember from './AddProjectMember'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'
import { controlSurface } from '../domain/styles'
import Button from './ui/Button'
import Card from './ui/Card'
import Field from './ui/Field'

interface ProjectSettingsProps {
    project: Project
}

interface SettingsFormData {
    name: string
    description: string
    status: ProjectStatus
    priority: Priority
    /** `yyyy-MM-dd`, as the date inputs expect. */
    start_date: string
    end_date: string
    progress: number
}

const toFormData = (project: Project): SettingsFormData => ({
    name: project.name,
    description: project.description ?? '',
    status: project.status,
    priority: project.priority,
    start_date: toDateInputValue(project.start_date),
    end_date: toDateInputValue(project.end_date),
    progress: project.progress,
})

export default function ProjectSettings({ project }: ProjectSettingsProps) {
    const dispatch = useAppDispatch()
    const formId = useId()

    const [formData, setFormData] = useState<SettingsFormData>(() => toFormData(project))
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    // Reload the form when the user navigates to a different project.
    useEffect(() => {
        setFormData(toFormData(project))
    }, [project])

    const update = <K extends keyof SettingsFormData>(key: K, value: SettingsFormData[K]) =>
        setFormData((prev) => ({ ...prev, [key]: value }))

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!formData.name.trim()) return

        dispatch(
            updateProject({
                ...project,
                name: formData.name.trim(),
                description: formData.description.trim() || null,
                status: formData.status,
                priority: formData.priority,
                start_date: fromDateInput(formData.start_date) ?? project.start_date,
                end_date: fromDateInput(formData.end_date) ?? project.end_date,
                progress: formData.progress,
            })
        )

        toast.success('Project updated')
    }

    return (
        <div className="grid gap-6 lg:grid-cols-2 items-start">
            {/* Project Details */}
            <Card className="p-5">
                <h2 className="mb-4 font-semibold text-fg">Project Details</h2>

                <form id={formId} onSubmit={handleSubmit} className="space-y-4">
                    <Field htmlFor="settings-name" label="Project Name">
                        <input
                            id="settings-name"
                            value={formData.name}
                            onChange={(e) => update('name', e.target.value)}
                            className={controlSurface}
                            required
                        />
                    </Field>

                    <Field htmlFor="settings-description" label="Description">
                        <textarea
                            id="settings-description"
                            value={formData.description}
                            onChange={(e) => update('description', e.target.value)}
                            className={`${controlSurface} h-24 resize-none`}
                        />
                    </Field>

                    <div className="grid grid-cols-2 gap-4">
                        <Field htmlFor="settings-status" label="Status">
                            <select
                                id="settings-status"
                                value={formData.status}
                                onChange={(e) => update('status', e.target.value as ProjectStatus)}
                                className={controlSurface}
                            >
                                {PROJECT_STATUS_SETTINGS_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field htmlFor="settings-priority" label="Priority">
                            <select
                                id="settings-priority"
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
                        <Field htmlFor="settings-start" label="Start Date">
                            <input
                                id="settings-start"
                                type="date"
                                value={formData.start_date}
                                onChange={(e) => update('start_date', e.target.value)}
                                className={controlSurface}
                            />
                        </Field>
                        <Field htmlFor="settings-end" label="End Date">
                            <input
                                id="settings-end"
                                type="date"
                                value={formData.end_date}
                                min={formData.start_date || undefined}
                                onChange={(e) => update('end_date', e.target.value)}
                                className={controlSurface}
                            />
                        </Field>
                    </div>

                    <Field htmlFor="settings-progress" label={`Progress: ${formData.progress}%`}>
                        <input
                            id="settings-progress"
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={formData.progress}
                            onChange={(e) => update('progress', Number(e.target.value))}
                            className="w-full accent-[var(--accent)]"
                        />
                    </Field>

                    <div className="flex justify-end pt-1">
                        <Button type="submit" variant="primary" icon={Save} disabled={!formData.name.trim()}>
                            Save Changes
                        </Button>
                    </div>
                </form>
            </Card>

            {/* Team Members */}
            <Card className="p-5">
                <div className="mb-4 flex items-center justify-between gap-4">
                    <h2 className="font-semibold text-fg">
                        Team Members{' '}
                        <span className="text-sm font-normal text-fg-muted">({project.members.length})</span>
                    </h2>
                    <Button
                        variant="secondary"
                        size="sm"
                        icon={Plus}
                        aria-label="Add project member"
                        onClick={() => setIsDialogOpen(true)}
                    >
                        Add
                    </Button>
                    <AddProjectMember
                        isDialogOpen={isDialogOpen}
                        setIsDialogOpen={setIsDialogOpen}
                        projectId={project.id}
                    />
                </div>

                {project.members.length === 0 ? (
                    <p className="py-8 text-center text-sm text-fg-subtle">No members on this project yet.</p>
                ) : (
                    <div className="space-y-2">
                        {project.members.map((member) => (
                            <div
                                key={member.id}
                                className="flex items-center gap-3 rounded-control bg-surface-2 px-3 py-2.5"
                            >
                                <Avatar src={member.user.image} name={member.user.name} size="size-8" />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-fg">{member.user.name}</p>
                                    <p className="truncate text-xs text-fg-subtle">{member.user.email}</p>
                                </div>
                                {project.team_lead === member.user.id && <Badge tone="accent">Team Lead</Badge>}
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    )
}
