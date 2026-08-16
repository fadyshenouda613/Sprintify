interface SkeletonProps {
    className?: string
}

/** A single shimmering placeholder block. */
export const Skeleton = ({ className = '' }: SkeletonProps) => (
    <div
        aria-hidden
        className={`rounded-control bg-surface-2 ${className}`}
        style={{
            backgroundImage:
                'linear-gradient(90deg, transparent 0%, var(--surface-3) 40%, var(--surface-3) 60%, transparent 100%)',
            backgroundSize: '200% 100%',
            animation: 'skeleton-shimmer 1.4s ease-in-out infinite',
        }}
    />
)

/**
 * Route-level placeholder. Mirrors the shape shared by every page — a heading,
 * a row of stat tiles and a content block — so the layout does not jump when the
 * real content arrives.
 */
export const PageSkeleton = () => (
    <div className="max-w-6xl mx-auto space-y-8" role="status" aria-label="Loading">
        <div className="space-y-2">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-28 rounded-card" />
            ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
            <Skeleton className="lg:col-span-2 h-80 rounded-card" />
            <Skeleton className="h-80 rounded-card" />
        </div>
    </div>
)

export default Skeleton
