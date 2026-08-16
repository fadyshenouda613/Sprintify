interface ProgressBarProps {
    /** 0–100. Values outside the range are clamped. */
    value: number
    size?: 'sm' | 'md'
    barClassName?: string
    className?: string
}

const HEIGHTS = { sm: 'h-1.5', md: 'h-2' } as const

const ProgressBar = ({ value, size = 'sm', barClassName = 'bg-accent', className = '' }: ProgressBarProps) => {
    const clamped = Math.max(0, Math.min(100, value || 0))

    return (
        <div
            className={`w-full ${HEIGHTS[size]} rounded-full bg-surface-2 overflow-hidden ${className}`}
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <div
                className={`${HEIGHTS[size]} rounded-full transition-[width] duration-500 ease-out ${barClassName}`}
                style={{ width: `${clamped}%` }}
            />
        </div>
    )
}

export default ProgressBar
