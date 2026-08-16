import { useId, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { UserPlus } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { selectCurrentWorkspace } from '../features/workspace/selectors'
import { addProjectMember } from '../features/workspace/workspaceSlice'
import { makeProjectMember } from '../domain/factories'
import { controlSurface } from '../domain/styles'
import Button from './ui/Button'
import Dialog from './ui/Dialog'
import Field from './ui/Field'

interface AddProjectMemberProps {
    isDialogOpen: boolean
    setIsDialogOpen: (open: boolean) => void
    projectId: string
}

const AddProjectMember = ({ isDialogOpen, setIsDialogOpen, projectId }: AddProjectMemberProps) => {
    const dispatch = useAppDispatch()
    const currentWorkspace = useAppSelector(selectCurrentWorkspace)
    const formId = useId()

    const project = currentWorkspace?.projects.find((p) => p.id === projectId)
    const projectMemberEmails = project?.members.map((member) => member.user.email) ?? []

    const available = (currentWorkspace?.members ?? []).filter(
        (member) => !projectMemberEmails.includes(member.user.email)
    )

    const [email, setEmail] = useState('')

    const close = () => {
        setEmail('')
        setIsDialogOpen(false)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const member = available.find((candidate) => candidate.user.email === email)
        if (!member || !projectId) return

        dispatch(addProjectMember({ projectId, member: makeProjectMember(member.user, projectId) }))
        toast.success(`${member.user.name} added to ${project?.name ?? 'the project'}`)
        close()
    }

    return (
        <Dialog
            open={isDialogOpen}
            onClose={close}
            title="Add member to project"
            description={project?.name}
            icon={<UserPlus className="size-5 text-accent" />}
            footer={
                <>
                    <Button variant="secondary" onClick={close}>
                        Cancel
                    </Button>
                    <Button type="submit" form={formId} variant="primary" disabled={!email}>
                        Add Member
                    </Button>
                </>
            }
        >
            <form id={formId} onSubmit={handleSubmit}>
                <Field
                    htmlFor="add-member-email"
                    label="Workspace member"
                    hint={
                        available.length === 0
                            ? 'Everyone in this workspace is already on the project.'
                            : 'Only workspace members can be added.'
                    }
                >
                    <select
                        id="add-member-email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={controlSurface}
                        disabled={available.length === 0}
                        required
                    >
                        <option value="">Select a member</option>
                        {available.map((member) => (
                            <option key={member.user.id} value={member.user.email}>
                                {member.user.name} — {member.user.email}
                            </option>
                        ))}
                    </select>
                </Field>
            </form>
        </Dialog>
    )
}

export default AddProjectMember
