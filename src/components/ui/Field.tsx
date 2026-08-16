import type { ReactNode } from 'react'

interface FieldProps {
    /** Must match the control's `id`. */
    htmlFor: string
    label: ReactNode
    hint?: ReactNode
    error?: string
    className?: string
    children: ReactNode
}

/**
 * Label + control + message. Replaces the three near-identical `inputClass`
 * strings that `CreateTaskDialog`, `CreateProjectDialog` and `ProjectSettings`
 * each declared privately.
 *
 * The control itself is a plain `<input>` / `<select>` / `<textarea>` styled
 * with `controlSurface` from `src/domain/styles.ts`.
 */
const Field = ({ htmlFor, label, hint, error, className = '', children }: FieldProps) => (
    <div className={`space-y-1.5 ${className}`}>
        <label htmlFor={htmlFor} className="block text-sm font-medium text-fg">
            {label}
        </label>
        {children}
        {error ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        ) : (
            hint && <p className="text-xs text-fg-subtle">{hint}</p>
        )}
    </div>
)

export default Field
