import { useState, useRef, useEffect, useId, type FormEvent } from 'react'
import { ChevronDown, Check, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { addWorkspace, setCurrentWorkspace } from '../features/workspace/workspaceSlice'
import { selectCurrentWorkspace, selectWorkspaces } from '../features/workspace/selectors'
import { makeWorkspace } from '../domain/factories'
import { useCurrentUser } from '../hooks/useCurrentUser'
import { assets, dummyUsers } from '../assets/assets'
import { controlSurface } from '../domain/styles'
import Button from './ui/Button'
import Dialog from './ui/Dialog'
import Field from './ui/Field'

const CreateWorkspaceDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const currentUser = useCurrentUser()
    const formId = useId()

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!name.trim()) return

        // There is no auth, so the signed-in fixture user owns anything created.
        const owner = dummyUsers.find((user) => user.id === currentUser.id) ?? dummyUsers[0]

        dispatch(
            addWorkspace(
                makeWorkspace({ name, description, owner, image_url: assets.workspace_img_default })
            )
        )

        toast.success(`Workspace “${name.trim()}” created`)
        setName('')
        setDescription('')
        onClose()
        navigate('/')
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title="Create workspace"
            description="A workspace holds its own projects, tasks and members."
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form={formId} variant="primary" disabled={!name.trim()}>
                        Create workspace
                    </Button>
                </>
            }
        >
            <form id={formId} onSubmit={handleSubmit} className="space-y-4">
                <Field htmlFor="new-workspace-name" label="Name">
                    <input
                        id="new-workspace-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Acme Corp"
                        className={controlSurface}
                        required
                    />
                </Field>

                <Field htmlFor="new-workspace-description" label="Description" hint="Optional.">
                    <textarea
                        id="new-workspace-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What does this team work on?"
                        className={`${controlSurface} h-20 resize-none`}
                    />
                </Field>
            </form>
        </Dialog>
    )
}

function WorkspaceDropdown() {
    const workspaces = useAppSelector(selectWorkspaces)
    const currentWorkspace = useAppSelector(selectCurrentWorkspace)
    const [isOpen, setIsOpen] = useState(false)
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const onSelectWorkspace = (workspaceId: string) => {
        dispatch(setCurrentWorkspace(workspaceId))
        setIsOpen(false)
        navigate('/')
    }

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <div className="relative p-3 border-b border-line" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                className="w-full flex items-center justify-between gap-2 p-2 text-left rounded-control transition-colors hover:bg-surface-2"
            >
                <div className="flex items-center gap-3 min-w-0">
                    <img
                        src={currentWorkspace?.image_url}
                        alt=""
                        className="size-8 rounded-control object-cover ring-1 ring-line"
                    />
                    <div className="min-w-0">
                        <p className="font-semibold text-fg text-sm truncate">
                            {currentWorkspace?.name || 'Select Workspace'}
                        </p>
                        <p className="text-xs text-fg-subtle truncate">
                            {currentWorkspace?.members.length ?? 0} member
                            {currentWorkspace?.members.length === 1 ? '' : 's'}
                        </p>
                    </div>
                </div>
                <ChevronDown
                    className={`size-4 text-fg-subtle flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && (
                <div
                    role="listbox"
                    className="absolute z-50 left-3 right-3 top-full rounded-card border border-line bg-surface shadow-pop p-1.5"
                >
                    <p className="px-2.5 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
                        Workspaces
                    </p>

                    {/* BUG-12 fixed: this used to map the imported fixture rather
                        than the store, so a workspace created at runtime never
                        appeared, and it read a `membersCount` field that does not
                        exist so every row said "0 members". */}
                    {workspaces.map((ws) => (
                        <button
                            key={ws.id}
                            type="button"
                            role="option"
                            aria-selected={currentWorkspace?.id === ws.id}
                            onClick={() => onSelectWorkspace(ws.id)}
                            className="w-full flex items-center gap-3 p-2 rounded-control text-left transition-colors hover:bg-surface-2"
                        >
                            <img src={ws.image_url} alt="" className="size-6 rounded object-cover ring-1 ring-line" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-fg truncate">{ws.name}</p>
                                <p className="text-xs text-fg-subtle truncate">
                                    {ws.members.length} member{ws.members.length === 1 ? '' : 's'}
                                </p>
                            </div>
                            {currentWorkspace?.id === ws.id && (
                                <Check className="size-4 text-accent flex-shrink-0" />
                            )}
                        </button>
                    ))}

                    <div className="my-1.5 border-t border-line" />

                    <button
                        type="button"
                        onClick={() => {
                            setIsOpen(false)
                            setIsCreateOpen(true)
                        }}
                        className="w-full flex items-center gap-2 p-2 rounded-control text-sm text-accent transition-colors hover:bg-accent-soft"
                    >
                        <Plus className="size-4" /> Create workspace
                    </button>
                </div>
            )}

            <CreateWorkspaceDialog open={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </div>
    )
}

export default WorkspaceDropdown
