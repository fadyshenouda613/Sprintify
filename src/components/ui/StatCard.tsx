import type { LucideIcon } from 'lucide-react'
import { toneIconChip, type Tone } from '../../domain/styles'
import Card from './Card'

interface StatCardProps {
    icon: LucideIcon
    title: string
    value: string | number
    subtitle?: string
    tone?: Tone
}

/** The metric tile used by the dashboard, the project header and the team page. */
const StatCard = ({ icon: Icon, title, value, subtitle, tone = 'accent' }: StatCardProps) => (
    <Card interactive className="p-5">
        <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
                <p className="text-sm text-fg-muted">{title}</p>
                <p className="text-3xl font-semibold tracking-tight text-fg mt-1 tabular-nums">{value}</p>
                {subtitle && <p className="text-xs text-fg-subtle mt-1 truncate">{subtitle}</p>}
            </div>
            <div className={`p-2.5 rounded-control flex-shrink-0 ${toneIconChip[tone]}`}>
                <Icon size={18} />
            </div>
        </div>
    </Card>
)

export default StatCard
