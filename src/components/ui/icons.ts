/**
 * Icon lookups for domain enums.
 *
 * These live here rather than in `src/domain/` because lucide icons are React
 * components and the domain layer is deliberately framework-free. `ProjectTasks`
 * and `RecentActivity` each carried their own copy of this map, and the two
 * disagreed on IMPROVEMENT and OTHER — this is the single version.
 */
import { Bug, GitCommit, MessageSquare, SquareIcon, Zap, type LucideIcon } from 'lucide-react'
import type { TaskType } from '../../domain/types'

export const TASK_TYPE_ICONS: Record<TaskType, LucideIcon> = {
    TASK: SquareIcon,
    BUG: Bug,
    FEATURE: Zap,
    IMPROVEMENT: GitCommit,
    OTHER: MessageSquare,
}
