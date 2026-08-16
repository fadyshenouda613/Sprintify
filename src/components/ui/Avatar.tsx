interface AvatarProps {
    src?: string
    /** Used as the accessible name; falls back to a generic label. */
    name?: string
    /** Tailwind size utility, e.g. `size-5`. */
    size?: string
    className?: string
}

/**
 * User avatar. Centralised mainly so the alt text is derived from the person's
 * name instead of the literal string "avatar" that was repeated inline.
 */
const Avatar = ({ src, name, size = 'size-5', className = '' }: AvatarProps) => {
    if (!src) {
        return (
            <span
                title={name}
                className={`${size} rounded-full bg-surface-2 text-fg-muted ring-1 ring-line inline-flex items-center justify-center text-[0.65em] font-semibold uppercase ${className}`}
            >
                {name?.[0] ?? '?'}
            </span>
        )
    }

    return (
        <img
            src={src}
            alt={name ? `${name}'s avatar` : 'User avatar'}
            title={name}
            className={`${size} rounded-full object-cover bg-surface-2 ${className}`}
        />
    )
}

interface AvatarStackProps {
    people: { id: string; name?: string; image?: string }[]
    /** How many avatars to show before collapsing into "+N". */
    max?: number
    size?: string
}

/** Overlapping avatars with a "+N" overflow chip, for cards and list rows. */
export const AvatarStack = ({ people, max = 4, size = 'size-6' }: AvatarStackProps) => {
    if (people.length === 0) return null

    const shown = people.slice(0, max)
    const overflow = people.length - shown.length

    return (
        <div className="flex items-center -space-x-2">
            {shown.map((person) => (
                <Avatar
                    key={person.id}
                    src={person.image}
                    name={person.name}
                    size={size}
                    className="ring-2 ring-surface"
                />
            ))}
            {overflow > 0 && (
                <span
                    className={`${size} rounded-full ring-2 ring-surface bg-surface-2 text-fg-muted inline-flex items-center justify-center text-[10px] font-medium`}
                >
                    +{overflow}
                </span>
            )}
        </div>
    )
}

export default Avatar
