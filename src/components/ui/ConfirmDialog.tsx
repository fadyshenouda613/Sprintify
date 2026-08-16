import { AlertTriangleIcon } from 'lucide-react'
import Button from './Button'
import Dialog from './Dialog'

interface ConfirmDialogProps {
    open: boolean
    title: string
    description: string
    confirmLabel?: string
    cancelLabel?: string
    destructive?: boolean
    loading?: boolean
    onConfirm: () => void
    onCancel: () => void
}

/**
 * Replaces `window.confirm`, which blocks the main thread, cannot be styled and
 * cannot be tested (docs/AUDIT.md).
 */
const ConfirmDialog = ({
    open,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    destructive = false,
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) => (
    <Dialog
        open={open}
        onClose={onCancel}
        title={title}
        icon={
            destructive ? (
                <span className="flex size-8 items-center justify-center rounded-full bg-rose-500/10">
                    <AlertTriangleIcon className="size-4 text-rose-500" />
                </span>
            ) : undefined
        }
        footer={
            <>
                <Button variant="secondary" onClick={onCancel}>
                    {cancelLabel}
                </Button>
                <Button variant={destructive ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
                    {confirmLabel}
                </Button>
            </>
        }
    >
        <p className="text-sm text-fg-muted">{description}</p>
    </Dialog>
)

export default ConfirmDialog
