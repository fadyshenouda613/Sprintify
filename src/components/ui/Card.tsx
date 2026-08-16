import type { ElementType, ReactNode } from 'react'

interface CardProps {
    /** Render as a different element — `Link` for clickable cards, `li`, … */
    as?: ElementType
    /** Adds the hover lift used by every clickable surface. */
    interactive?: boolean
    /** Drop the default padding when the card owns its own header/body layout. */
    padded?: boolean
    className?: string
    children: ReactNode
    [key: string]: unknown
}

const BASE = 'bg-surface border border-line rounded-card shadow-card transition-all duration-200'
// Flat treatment: the border and a faint shadow carry the hover, rather than the
// card floating up off the page.
const INTERACTIVE = 'hover:shadow-lift hover:border-line-strong'

/**
 * Every panel in the app. Replaces `cardSurface`, `panelSurface`, `StatCard`'s
 * private SURFACE constant and several inline copies, which differed only in
 * which zinc shade they happened to use for the border.
 */
const Card = ({ as: Component = 'div', interactive = false, padded = false, className = '', children, ...rest }: CardProps) => (
    <Component
        className={`${BASE} ${interactive ? INTERACTIVE : ''} ${padded ? 'p-5' : ''} ${className}`}
        {...rest}
    >
        {children}
    </Component>
)

export default Card
