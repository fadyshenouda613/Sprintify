import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
    icon: LucideIcon
    title?: ReactNode
    description?: ReactNode
    /** Optional call to action rendered under the copy. */
    action?: ReactNode
    /** `sm` for empty panels inside a page, `md` for a whole empty page. */
    size?: 'sm' | 'md'
    className?: string
}

/**
 * The "nothing here yet" block: a circled icon above a heading, an explanation
 * and an optional action.
 */
const EmptyState = ({ icon: Icon, title, description, action, size = 'md', className = '' }: EmptyStateProps) => {
    const isSmall = size === 'sm'

    return (
        <div className={`text-center ${isSmall ? 'py-10' : 'py-16'} ${className}`}>
            <div
                className={`${isSmall ? 'size-12' : 'size-16'} mx-auto mb-4 rounded-full bg-surface-2 text-fg-subtle flex items-center justify-center`}
            >
                <Icon className={isSmall ? 'size-5' : 'size-7'} />
            </div>
            {title && (
                <h3 className={`font-semibold text-fg ${isSmall ? 'text-sm' : 'text-lg'} mb-1`}>{title}</h3>
            )}
            {description && (
                <p className={`text-fg-muted ${isSmall ? 'text-xs' : 'text-sm'} ${action ? 'mb-5' : ''}`}>
                    {description}
                </p>
            )}
            {action}
        </div>
    )
}

export default EmptyState
