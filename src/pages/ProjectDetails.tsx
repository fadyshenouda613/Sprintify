import { lazy, Suspense, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
    ArrowLeftIcon,
    PlusIcon,
    SettingsIcon,
    BarChart3Icon,
    CalendarIcon,
    CheckCircle2Icon,
    ClockIcon,
    KanbanIcon,
    ListChecksIcon,
    UsersIcon,
    FolderOpenIcon,
    type LucideIcon,
} from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectProjects } from '../features/workspace/selectors'
import { projectStatusTone, priorityTone } from '../domain/styles'
import { PROJECT_STATUS_LABELS } from '../domain/constants'
import ProjectSettings from '../components/ProjectSettings'
import CreateTaskDialog from '../components/CreateTaskDialog'
import ProjectCalendar from '../components/ProjectCalendar'
import ProjectBoard from '../components/ProjectBoard'
import ProjectTasks from '../components/ProjectTasks'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import StatCard from '../components/ui/StatCard'
import { Skeleton } from '../components/ui/Skeleton'

// recharts is the heaviest dependency in the bundle and only the analytics tab
// needs it, so it stays out of this route's chunk too.
const ProjectAnalytics = lazy(() => import('../components/ProjectAnalytics'))

type TabKey = 'tasks' | 'board' | 'calendar' | 'analytics' | 'settings'

const TABS: { key: TabKey; label: string; icon: LucideIcon }[] = [
    { key: 'tasks', label: 'Tasks', icon: ListChecksIcon },
    { key: 'board', label: 'Board', icon: KanbanIcon },
    { key: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { key: 'analytics', label: 'Analytics', icon: BarChart3Icon },
    { key: 'settings', label: 'Settings', icon: SettingsIcon },
]

const isTabKey = (value: string | null): value is TabKey => TABS.some((tab) => tab.key === value)

export default function ProjectDetail() {
    const [searchParams, setSearchParams] = useSearchParams()
    const id = searchParams.get('id')
    const tab = searchParams.get('tab')

    const navigate = useNavigate()
    const projects = useAppSelector(selectProjects)

    const [showCreateTask, setShowCreateTask] = useState(false)

    // The URL is the single source of truth for the active tab — the previous
    // `useState` + `useEffect` pair could disagree with it for a render.
    const activeTab: TabKey = isTabKey(tab) ? tab : 'tasks'

    // Derived during render: no `useState` + `useEffect` round-trip.
    const project = projects.find((p) => p.id === id)
    const tasks = project?.tasks ?? []

    if (!project) {
        return (
            <EmptyState
                icon={FolderOpenIcon}
                title="Project not found"
                description="It may have been deleted, or the link is out of date."
                action={
                    <Button variant="primary" onClick={() => navigate('/projects')}>
                        Back to Projects
                    </Button>
                }
            />
        )
    }

    const infoCards = [
        { icon: ListChecksIcon, title: 'Total Tasks', value: tasks.length, tone: 'info' as const },
        {
            icon: CheckCircle2Icon,
            title: 'Completed',
            value: tasks.filter((t) => t.status === 'DONE').length,
            tone: 'success' as const,
        },
        {
            icon: ClockIcon,
            title: 'Open',
            value: tasks.filter((t) => t.status !== 'DONE').length,
            tone: 'warning' as const,
        },
        {
            icon: UsersIcon,
            title: 'Team Members',
            value: project.members?.length || 0,
            tone: 'purple' as const,
        },
    ]

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex max-md:flex-col gap-4 flex-wrap items-start justify-between">
                <div className="flex items-start gap-3 min-w-0">
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Back to projects"
                        icon={ArrowLeftIcon}
                        onClick={() => navigate('/projects')}
                        className="mt-0.5"
                    />
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-fg">{project.name}</h1>
                            <Badge tone={projectStatusTone[project.status]}>
                                {PROJECT_STATUS_LABELS[project.status]}
                            </Badge>
                            <Badge tone={priorityTone[project.priority]}>{project.priority}</Badge>
                        </div>
                        {project.description && (
                            <p className="mt-1 text-sm text-fg-muted line-clamp-2">{project.description}</p>
                        )}
                    </div>
                </div>

                <Button variant="primary" icon={PlusIcon} onClick={() => setShowCreateTask(true)}>
                    New Task
                </Button>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {infoCards.map((card) => (
                    <StatCard key={card.title} {...card} />
                ))}
            </div>

            {/* Tabs */}
            <div>
                <div
                    role="tablist"
                    aria-label="Project sections"
                    className="inline-flex flex-wrap gap-1 rounded-control border border-line bg-surface-2 p-1"
                >
                    {TABS.map((tabItem) => {
                        const isActive = activeTab === tabItem.key
                        return (
                            <button
                                key={tabItem.key}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setSearchParams({ id: id ?? '', tab: tabItem.key })}
                                className={`flex items-center gap-2 rounded-control px-3.5 py-1.5 text-sm transition-all duration-150 ${
                                    isActive
                                        ? 'bg-surface text-fg font-medium shadow-sm'
                                        : 'text-fg-muted hover:text-fg'
                                }`}
                            >
                                <tabItem.icon className="size-3.5" />
                                {tabItem.label}
                            </button>
                        )
                    })}
                </div>

                <div className="mt-6">
                    {activeTab === 'tasks' && <ProjectTasks tasks={tasks} projectId={project.id} />}
                    {activeTab === 'board' && <ProjectBoard tasks={tasks} />}
                    {activeTab === 'calendar' && <ProjectCalendar tasks={tasks} />}
                    {activeTab === 'analytics' && (
                        <Suspense fallback={<Skeleton className="h-96 rounded-card" />}>
                            <ProjectAnalytics tasks={tasks} project={project} />
                        </Suspense>
                    )}
                    {activeTab === 'settings' && <ProjectSettings project={project} />}
                </div>
            </div>

            {/* Create Task Modal */}
            <CreateTaskDialog
                showCreateTask={showCreateTask}
                setShowCreateTask={setShowCreateTask}
                projectId={project.id}
            />
        </div>
    )
}
