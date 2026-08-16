import { useState, type FormEvent, useId } from 'react'
import toast from 'react-hot-toast'
import { Mail, UserPlus } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { selectCurrentWorkspace } from '../features/workspace/selectors'
import { addWorkspaceMember } from '../features/workspace/workspaceSlice'
import { makeWorkspaceMember } from '../domain/factories'
import { WORKSPACE_ROLE_OPTIONS } from '../domain/constants'
import type { WorkspaceRole } from '../domain/types'
import { controlSurface } from '../domain/styles'
import Button from './ui/Button'
import Dialog from './ui/Dialog'
import Field from './ui/Field'

interface InviteMemberDialogProps {
    isDialogOpen: boolean
    setIsDialogOpen: (open: boolean) => void
}

const InviteMemberDialog = ({ isDialogOpen, setIsDialogOpen }: InviteMemberDialogProps) => {
    const dispatch = useAppDispatch()
    const currentWorkspace = useAppSelector(selectCurrentWorkspace)
    const formId = useId()

    const [email, setEmail] = useState('')
    const [role, setRole] = useState<WorkspaceRole>('MEMBER')

    const normalized = email.trim().toLowerCase()
    const isDuplicate =
        normalized.length > 0 &&
        (currentWorkspace?.members ?? []).some((member) => member.user.email.toLowerCase() === normalized)

    const close = () => {
        setEmail('')
        setRole('MEMBER')
        setIsDialogOpen(false)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!currentWorkspace || !normalized || isDuplicate) return

        dispatch(addWorkspaceMember(makeWorkspaceMember(normalized, role, currentWorkspace.id)))
        toast.success(`Invitation sent to ${normalized}`)
        close()
    }

    return (
        <Dialog
            open={isDialogOpen}
            onClose={close}
            title="Invite team member"
            description={currentWorkspace ? `Inviting to ${currentWorkspace.name}` : undefined}
            icon={<UserPlus className="size-5 text-accent" />}
            footer={
                <>
                    <Button variant="secondary" onClick={close}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        form={formId}
                        variant="primary"
                        disabled={!currentWorkspace || !normalized || isDuplicate}
                    >
                        Send Invitation
                    </Button>
                </>
            }
        >
            <form id={formId} onSubmit={handleSubmit} className="space-y-4">
                <Field
                    htmlFor="invite-email"
                    label="Email Address"
                    error={isDuplicate ? 'That person is already in this workspace.' : undefined}
                >
                    <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
                        <input
                            id="invite-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className={`${controlSurface} pl-9`}
                            required
                        />
                    </div>
                </Field>

                <Field htmlFor="invite-role" label="Role">
                    <select
                        id="invite-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as WorkspaceRole)}
                        className={controlSurface}
                    >
                        {WORKSPACE_ROLE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </Field>
            </form>
        </Dialog>
    )
}

export default InviteMemberDialog
