import { useEffect, useId, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { SettingsIcon } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { selectCurrentWorkspace } from '../features/workspace/selectors'
import { updateWorkspace } from '../features/workspace/workspaceSlice'
import { controlSurface } from '../domain/styles'
import Button from './ui/Button'
import Dialog from './ui/Dialog'
import Field from './ui/Field'

interface WorkspaceSettingsDialogProps {
    open: boolean
    onClose: () => void
}

/** Renames the current workspace. Wired to the sidebar's "Settings" item, which
 *  previously had no handler at all (docs/AUDIT.md, "Dead controls"). */
const WorkspaceSettingsDialog = ({ open, onClose }: WorkspaceSettingsDialogProps) => {
    const dispatch = useAppDispatch()
    const workspace = useAppSelector(selectCurrentWorkspace)
    const formId = useId()

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    // Reset the fields each time the dialog opens, so a cancelled edit is
    // discarded rather than lingering until the next open.
    useEffect(() => {
        if (open && workspace) {
            setName(workspace.name)
            setDescription(workspace.description ?? '')
        }
    }, [open, workspace])

    if (!workspace) return null

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!name.trim()) return

        dispatch(
            updateWorkspace({
                ...workspace,
                name: name.trim(),
                description: description.trim() || null,
                updatedAt: new Date().toISOString(),
            })
        )
        toast.success('Workspace updated')
        onClose()
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title="Workspace settings"
            description={workspace.name}
            icon={<SettingsIcon className="size-5 text-accent" />}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form={formId} variant="primary" disabled={!name.trim()}>
                        Save changes
                    </Button>
                </>
            }
        >
            <form id={formId} onSubmit={handleSubmit} className="space-y-4">
                <Field htmlFor="workspace-name" label="Name">
                    <input
                        id="workspace-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={controlSurface}
                        required
                    />
                </Field>

                <Field htmlFor="workspace-description" label="Description">
                    <textarea
                        id="workspace-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What is this workspace for?"
                        className={`${controlSurface} h-24 resize-none`}
                    />
                </Field>
            </form>
        </Dialog>
    )
}

export default WorkspaceSettingsDialog
