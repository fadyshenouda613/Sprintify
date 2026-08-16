import type { ReactNode } from 'react'
import { toneBadge, type Tone } from '../../domain/styles'

interface BadgeProps {
    tone?: Tone
    size?: 'xs' | 'sm'
    className?: string
    children: ReactNode
}

const SIZES = {
    xs: 'px-1.5 py-0.5 text-[10px]',
    sm: 'px-2 py-0.5 text-xs',
} as const

/**
 * Status/priority/type pill. The colour comes from a semantic tone, so the same
 * domain value looks identical everywhere it appears — which was not true of the
 * inline `<span className={someMap[value]}>` this replaces.
 */
const Badge = ({ tone = 'neutral', size = 'sm', className = '', children }: BadgeProps) => (
    <span
        className={`inline-flex items-center gap-1 rounded-chip font-medium whitespace-nowrap ${SIZES[size]} ${toneBadge[tone]} ${className}`}
    >
        {children}
    </span>
)

export default Badge
