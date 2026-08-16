import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2Icon, type LucideIcon } from 'lucide-react'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'icon'

const VARIANTS: Record<ButtonVariant, string> = {
    primary: 'bg-accent text-accent-fg hover:bg-accent-hover active:scale-[0.98]',
    secondary: 'bg-surface text-fg border border-line hover:bg-surface-2 hover:border-line-strong active:scale-[0.98]',
    ghost: 'text-fg-muted hover:bg-surface-2 hover:text-fg',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.98]',
}

const SIZES: Record<ButtonSize, string> = {
    sm: 'h-8 px-3 text-xs gap-1.5',
    md: 'h-10 px-4 text-sm gap-2',
    icon: 'size-9 justify-center',
}

const BASE =
    'inline-flex items-center rounded-control font-medium transition-all duration-150 ' +
    'disabled:pointer-events-none disabled:opacity-50 select-none'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
    size?: ButtonSize
    /** Leading icon. Swapped for a spinner while `loading`. */
    icon?: LucideIcon
    loading?: boolean
    children?: ReactNode
}

/**
 * The app's only button. Replaces a dozen hand-rolled `<button>` class strings
 * whose padding, radius and hover treatment had all drifted apart.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ variant = 'secondary', size = 'md', icon: Icon, loading = false, disabled, className = '', children, type = 'button', ...rest }, ref) => (
        <button
            ref={ref}
            type={type}
            disabled={disabled || loading}
            className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
            {...rest}
        >
            {loading ? (
                <Loader2Icon className="size-4 animate-spin" aria-hidden />
            ) : (
                Icon && <Icon className="size-4" aria-hidden />
            )}
            {children}
        </button>
    )
)
Button.displayName = 'Button'

export default Button
