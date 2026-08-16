import { useId, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { XIcon } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { selectCurrentWorkspace } from '../features/workspace/selectors'
import { addProject } from '../features/workspace/workspaceSlice'
import { makeProject } from '../domain/factories'
import { PRIORITY_OPTIONS, PROJECT_STATUS_FORM_OPTIONS } from '../domain/constants'
import type { Priority, ProjectStatus } from '../domain/types'
import { controlSurface } from '../domain/styles'
import Button from './ui/Button'
import Dialog from './ui/Dialog'
import Field from './ui/Field'

interface CreateProjectDialogProps {
    isDialogOpen: boolean
    setIsDialogOpen: (open: boolean) => void
}

interface ProjectFormData {
    name: string
    description: string
    status: ProjectStatus
    priority: Priority
    start_date: string
    end_date: string
    /** Emails of the members added to the project. */
    team_members: string[]
    /** Email of the lead. */
    team_lead: string
    progress: number
}

const INITIAL_FORM: ProjectFormData = {
    name: '',
    description: '',
    status: 'PLANNING',
    priority: 'MEDIUM',
    start_date: '',
    end_date: '',
    team_members: [],
    team_lead: '',
    progress: 0,
}

const CreateProjectDialog = ({ isDialogOpen, setIsDialogOpen }: CreateProjectDialogProps) => {
    const dispatch = useAppDispatch()
    const currentWorkspace = useAppSelector(selectCurrentWorkspace)
    const formId = useId()

    const [formData, setFormData] = useState<ProjectFormData>(INITIAL_FORM)

    const update = <K extends keyof ProjectFormData>(key: K, value: ProjectFormData[K]) =>
        setFormData((prev) => ({ ...prev, [key]: value }))

    const close = () => {
        setFormData(INITIAL_FORM)
        setIsDialogOpen(false)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!currentWorkspace || !formData.name.trim()) return

        dispatch(
            addProject(
                makeProject({
                    ...formData,
                    workspaceId: currentWorkspace.id,
                    workspaceMembers: currentWorkspace.members,
                })
            )
        )

        toast.success(`Project “${formData.name.trim()}” created`)
        close()
    }

    const removeTeamMember = (email: string) =>
        setFormData((prev) => ({ ...prev, team_members: prev.team_members.filter((m) => m !== email) }))

    // BUG-11 fixed twice over: the filter used to compare member *objects*
    // against the selected email strings, so it never excluded anyone, and each
    // option's value read `member.email` — the email lives on `member.user`, so
    // it was `undefined` and picking a member added an "undefined" chip.
    const availableMembers = (currentWorkspace?.members ?? []).filter(
        (member) => !formData.team_members.includes(member.user.email)
    )

    return (
        <Dialog
            open={isDialogOpen}
            onClose={close}
            size="lg"
            title="Create new project"
            description={currentWorkspace ? `In workspace: ${currentWorkspace.name}` : undefined}
            footer={
                <>
                    <Button variant="secondary" onClick={close}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        form={formId}
                        variant="primary"
                        disabled={!currentWorkspace || !formData.name.trim()}
                    >
                        Create Project
                    </Button>
                </>
            }
        >
            <form id={formId} onSubmit={handleSubmit} className="space-y-4">
                <Field htmlFor="project-name" label="Project Name">
                    <input
                        id="project-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => update('name', e.target.value)}
                        placeholder="Enter project name"
                        className={controlSurface}
                        required
                    />
                </Field>

                <Field htmlFor="project-description" label="Description">
                    <textarea
                        id="project-description"
                        value={formData.description}
                        onChange={(e) => update('description', e.target.value)}
                        placeholder="Describe your project"
                        className={`${controlSurface} h-20 resize-none`}
                    />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                    <Field htmlFor="project-status" label="Status">
                        <select
                            id="project-status"
                            value={formData.status}
                            onChange={(e) => update('status', e.target.value as ProjectStatus)}
                            className={controlSurface}
                        >
                            {PROJECT_STATUS_FORM_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field htmlFor="project-priority" label="Priority">
                        <select
                            id="project-priority"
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
                    <Field htmlFor="project-start" label="Start Date">
                        <input
                            id="project-start"
                            type="date"
                            value={formData.start_date}
                            onChange={(e) => update('start_date', e.target.value)}
                            className={controlSurface}
                        />
                    </Field>
                    <Field htmlFor="project-end" label="End Date">
                        <input
                            id="project-end"
                            type="date"
                            value={formData.end_date}
                            onChange={(e) => update('end_date', e.target.value)}
                            min={formData.start_date || undefined}
                            className={controlSurface}
                        />
                    </Field>
                </div>

                <Field htmlFor="project-lead" label="Project Lead">
                    <select
                        id="project-lead"
                        value={formData.team_lead}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                team_lead: e.target.value,
                                team_members: e.target.value
                                    ? [...new Set([...prev.team_members, e.target.value])]
                                    : prev.team_members,
                            }))
                        }
                        className={controlSurface}
                    >
                        <option value="">No lead</option>
                        {currentWorkspace?.members?.map((member) => (
                            <option key={member.user.email} value={member.user.email}>
                                {member.user.name} — {member.user.email}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field
                    htmlFor="project-members"
                    label="Team Members"
                    hint={availableMembers.length === 0 ? 'Everyone in the workspace has been added.' : undefined}
                >
                    <select
                        id="project-members"
                        value=""
                        disabled={availableMembers.length === 0}
                        className={controlSurface}
                        onChange={(e) => {
                            if (!e.target.value) return
                            setFormData((prev) => ({
                                ...prev,
                                team_members: [...new Set([...prev.team_members, e.target.value])],
                            }))
                        }}
                    >
                        <option value="">Add team members</option>
                        {availableMembers.map((member) => (
                            <option key={member.user.email} value={member.user.email}>
                                {member.user.name} — {member.user.email}
                            </option>
                        ))}
                    </select>

                    {formData.team_members.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                            {formData.team_members.map((email) => (
                                <span
                                    key={email}
                                    className="flex items-center gap-1 rounded-chip bg-accent-soft px-2.5 py-1 text-xs text-accent"
                                >
                                    {email}
                                    <button
                                        type="button"
                                        aria-label={`Remove ${email}`}
                                        onClick={() => removeTeamMember(email)}
                                        className="rounded-full p-0.5 transition-colors hover:bg-accent/20"
                                    >
                                        <XIcon className="size-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </Field>
            </form>
        </Dialog>
    )
}

export default CreateProjectDialog
