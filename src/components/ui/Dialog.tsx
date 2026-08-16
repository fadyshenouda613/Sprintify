import { useEffect, useId, useRef, type ReactNode } from 'react'
import { XIcon } from 'lucide-react'

const FOCUSABLE =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Marks the header's ✕ so the initial-focus pass can skip it. */
const DISMISS_ATTR = 'data-dialog-dismiss'

/**
 * Where the caret should land when the dialog opens: an explicit opt-in first,
 * otherwise the first control that is not the ✕, otherwise the ✕ itself (for
 * dialogs whose body is just text, like `ConfirmDialog`).
 */
const initialFocusTarget = (panel: HTMLElement): HTMLElement | undefined => {
    const explicit = panel.querySelector<HTMLElement>('[data-autofocus]')
    if (explicit) return explicit

    const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
    return focusable.find((element) => !element.hasAttribute(DISMISS_ATTR)) ?? focusable[0]
}

interface DialogProps {
    open: boolean
    onClose: () => void
    /** Rendered in the header; also becomes the dialog's accessible name. */
    title?: ReactNode
    /** Secondary line under the title. */
    description?: ReactNode
    /** Actions row pinned to the bottom of the panel. */
    footer?: ReactNode
    icon?: ReactNode
    size?: 'md' | 'lg'
    children: ReactNode
}

const SIZES = { md: 'max-w-md', lg: 'max-w-lg' } as const

/**
 * Modal shell shared by every dialog in the app.
 *
 * The previous version rendered a bare `<div>`: no role, no focus management, no
 * Escape handling and no scroll lock (docs/AUDIT.md, "Dialog accessibility").
 * Each caller also passed full replacement class strings so it could keep its own
 * look — those are gone now that the header/body/footer layout is shared.
 */
const Dialog = ({ open, onClose, title, description, footer, icon, size = 'md', children }: DialogProps) => {
    const panelRef = useRef<HTMLDivElement>(null)
    const titleId = useId()
    const descriptionId = useId()

    /*
     * Callers pass an inline arrow for `onClose`, so its identity changes on every
     * render. Depending on it directly (as this effect used to) re-ran the whole
     * setup on each keystroke, and the re-run stole focus back to the first field:
     * typing in a dialog's Description jumped the caret to its Name input.
     * The ref keeps the handler current while the effect below stays keyed on `open`.
     */
    const onCloseRef = useRef(onClose)
    useEffect(() => {
        onCloseRef.current = onClose
    })

    // Escape to close, Tab cycles inside the panel, focus is restored on close.
    useEffect(() => {
        if (!open) return

        const previouslyFocused = document.activeElement as HTMLElement | null

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.stopPropagation()
                onCloseRef.current()
                return
            }

            if (event.key !== 'Tab' || !panelRef.current) return

            const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
            if (focusable.length === 0) return

            const first = focusable[0]
            const last = focusable[focusable.length - 1]

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        const { overflow } = document.body.style
        document.body.style.overflow = 'hidden'

        // Focus the first control rather than the close button, so typing starts
        // in the form.
        if (panelRef.current) initialFocusTarget(panelRef.current)?.focus()

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.body.style.overflow = overflow
            previouslyFocused?.focus?.()
        }
    }, [open])

    if (!open) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            style={{ animation: 'dialog-overlay-in 150ms ease-out' }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                aria-describedby={description ? descriptionId : undefined}
                className={`relative w-full ${SIZES[size]} max-h-[90vh] flex flex-col bg-surface border border-line rounded-card shadow-pop text-fg`}
                style={{ animation: 'dialog-panel-in 180ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
                <button
                    type="button"
                    aria-label="Close dialog"
                    {...{ [DISMISS_ATTR]: '' }}
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 rounded-control text-fg-subtle hover:text-fg hover:bg-surface-2 transition-colors"
                >
                    <XIcon className="size-4" />
                </button>

                {title && (
                    <div className="px-6 pt-6 pb-4 pr-14">
                        <h2 id={titleId} className="text-lg font-semibold flex items-center gap-2">
                            {icon}
                            {title}
                        </h2>
                        {description && (
                            <p id={descriptionId} className="text-sm text-fg-muted mt-1">
                                {description}
                            </p>
                        )}
                    </div>
                )}

                <div className="px-6 pb-6 overflow-y-auto flex-1">{children}</div>

                {footer && (
                    <div className="px-6 py-4 border-t border-line flex justify-end gap-2 flex-shrink-0">{footer}</div>
                )}
            </div>
        </div>
    )
}

export default Dialog
