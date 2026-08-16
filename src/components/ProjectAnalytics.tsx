import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, CartesianGrid } from 'recharts'
import { CheckCircle, Clock, AlertTriangle, Users, type LucideIcon } from 'lucide-react'
import { percentage, summarizeTasks } from '../domain/tasks'
import { CHART_SERIES_COLORS, priorityTone, toneIconChip, toneSolid, type Tone } from '../domain/styles'
import { PRIORITY_LABELS, TASK_STATUS_LABELS, TASK_TYPE_LABELS } from '../domain/constants'
import { useThemeColors } from '../hooks/useThemeColors'
import { PRIORITIES, TASK_STATUSES, TASK_TYPES, type Project, type Task } from '../domain/types'
import Card from './ui/Card'
import ProgressBar from './ui/ProgressBar'

interface ProjectAnalyticsProps {
    project?: Project
    tasks: Task[]
}

interface Metric {
    label: string
    value: string | number
    icon: LucideIcon
    tone: Tone
}

const ProjectAnalytics = ({ project, tasks }: ProjectAnalyticsProps) => {
    // Recharts takes literal colours, so the axes have to be read from the same
    // CSS variables the rest of the UI uses or they vanish in dark mode.
    const { fgMuted, line } = useThemeColors()

    const { stats, statusData, typeData, priorityData } = useMemo(() => {
        const stats = summarizeTasks(tasks)

        return {
            stats,
            statusData: TASK_STATUSES.map((status) => ({
                name: TASK_STATUS_LABELS[status],
                value: stats.byStatus[status],
            })),
            // Empty slices are dropped so the pie chart has no zero-width wedges.
            typeData: TASK_TYPES.filter((type) => stats.byType[type] > 0).map((type) => ({
                name: TASK_TYPE_LABELS[type],
                value: stats.byType[type],
            })),
            priorityData: PRIORITIES.map((priority) => ({
                name: priority,
                label: PRIORITY_LABELS[priority],
                value: stats.byPriority[priority],
                percentage: percentage(stats.byPriority[priority], stats.total),
            })),
        }
    }, [tasks])

    const metrics: Metric[] = [
        { label: 'Completion Rate', value: `${stats.completionRate}%`, icon: CheckCircle, tone: 'success' },
        { label: 'Active Tasks', value: stats.inProgress, icon: Clock, tone: 'info' },
        { label: 'Overdue Tasks', value: stats.overdue, icon: AlertTriangle, tone: stats.overdue ? 'danger' : 'neutral' },
        { label: 'Team Size', value: project?.members?.length || 0, icon: Users, tone: 'purple' },
    ]

    const tooltipStyle = {
        backgroundColor: 'var(--surface)',
        border: `1px solid ${line}`,
        borderRadius: '0.625rem',
        fontSize: '0.75rem',
        color: 'var(--fg)',
    }

    return (
        <div className="space-y-6">
            {/* Metrics */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                {metrics.map((metric) => (
                    <Card key={metric.label} className="p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm text-fg-muted">{metric.label}</p>
                                <p className="mt-1 text-2xl font-semibold tabular-nums text-fg">{metric.value}</p>
                            </div>
                            <div className={`rounded-control p-2.5 ${toneIconChip[metric.tone]}`}>
                                <metric.icon className="size-5" />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="p-5">
                    <h2 className="mb-4 font-semibold text-fg">Tasks by Status</h2>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={statusData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={line} vertical={false} />
                            <XAxis
                                dataKey="name"
                                tick={{ fill: fgMuted, fontSize: 12 }}
                                axisLine={{ stroke: line }}
                                tickLine={false}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{ fill: fgMuted, fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip cursor={{ fill: line, opacity: 0.3 }} contentStyle={tooltipStyle} />
                            <Bar dataKey="value" name="Tasks" fill={CHART_SERIES_COLORS[0]} radius={[4, 4, 0, 0]} maxBarSize={64} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>

                <Card className="p-5">
                    <h2 className="mb-4 font-semibold text-fg">Tasks by Type</h2>
                    {typeData.length === 0 ? (
                        <p className="py-20 text-center text-sm text-fg-subtle">No tasks yet.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={typeData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={58}
                                    outerRadius={95}
                                    paddingAngle={2}
                                    stroke="var(--surface)"
                                    strokeWidth={2}
                                    label={({ name, value }) => `${name}: ${value}`}
                                    labelLine={{ stroke: line }}
                                >
                                    {typeData.map((entry, index) => (
                                        <Cell
                                            key={entry.name}
                                            fill={CHART_SERIES_COLORS[index % CHART_SERIES_COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={tooltipStyle} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </Card>
            </div>

            {/* Priority Breakdown */}
            <Card className="p-5">
                <h2 className="mb-4 font-semibold text-fg">Tasks by Priority</h2>
                <div className="space-y-4">
                    {priorityData.map((entry) => (
                        <div key={entry.name} className="space-y-2">
                            <div className="flex items-center justify-between gap-3">
                                <span className="flex items-center gap-2 text-sm text-fg">
                                    <span className={`size-2 rounded-full ${toneSolid[priorityTone[entry.name]]}`} />
                                    {entry.label}
                                </span>
                                <span className="flex items-center gap-2 text-xs text-fg-muted">
                                    {entry.value} task{entry.value === 1 ? '' : 's'}
                                    <span className="rounded-chip border border-line px-2 py-0.5 tabular-nums">
                                        {entry.percentage}%
                                    </span>
                                </span>
                            </div>
                            <ProgressBar
                                value={entry.percentage}
                                barClassName={toneSolid[priorityTone[entry.name]]}
                            />
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    )
}

export default ProjectAnalytics
