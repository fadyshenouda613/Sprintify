import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
    ChevronRightIcon,
    SettingsIcon,
    KanbanIcon,
    ListChecksIcon,
    ChartColumnIcon,
    CalendarIcon,
    ArrowRightIcon,
    type LucideIcon,
} from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectProjects } from '../features/workspace/selectors'
import { projectStatusTone, toneSolid } from '../domain/styles'

interface SubItem {
    title: string
    tab: string
    icon: LucideIcon
}

const SUB_ITEMS: SubItem[] = [
    { title: 'Tasks', tab: 'tasks', icon: ListChecksIcon },
    { title: 'Board', tab: 'board', icon: KanbanIcon },
    { title: 'Analytics', tab: 'analytics', icon: ChartColumnIcon },
    { title: 'Calendar', tab: 'calendar', icon: CalendarIcon },
    { title: 'Settings', tab: 'settings', icon: SettingsIcon },
]

const ProjectSidebar = () => {
    const location = useLocation()
    const [searchParams] = useSearchParams()
    const projects = useAppSelector(selectProjects)
    const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set())

    const toggleProject = (id: string) => {
        setExpandedProjects((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    return (
        <div className="mt-6 px-3">
            <div className="flex items-center justify-between px-3 py-2">
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">Projects</h3>
                <Link
                    to="/projects"
                    aria-label="View all projects"
                    className="flex size-5 items-center justify-center rounded text-fg-subtle transition-colors hover:bg-surface-2 hover:text-fg"
                >
                    <ArrowRightIcon className="size-3" />
                </Link>
            </div>

            <div className="space-y-0.5">
                {projects.map((project) => {
                    const isExpanded = expandedProjects.has(project.id)

                    return (
                        <div key={project.id}>
                            <button
                                type="button"
                                onClick={() => toggleProject(project.id)}
                                aria-expanded={isExpanded}
                                className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
                            >
                                <ChevronRightIcon
                                    className={`size-3 flex-shrink-0 text-fg-subtle transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                                />
                                <span
                                    className={`size-2 flex-shrink-0 rounded-full ${toneSolid[projectStatusTone[project.status]]}`}
                                />
                                <span className="truncate text-sm">{project.name}</span>
                            </button>

                            {isExpanded && (
                                <div className="ml-5 mt-0.5 space-y-0.5 border-l border-line pl-2">
                                    {SUB_ITEMS.map((subItem) => {
                                        const isActive =
                                            location.pathname === '/projectsDetail' &&
                                            searchParams.get('id') === project.id &&
                                            searchParams.get('tab') === subItem.tab

                                        return (
                                            <Link
                                                key={subItem.title}
                                                to={`/projectsDetail?id=${project.id}&tab=${subItem.tab}`}
                                                className={`flex items-center gap-2.5 rounded-control px-3 py-1.5 text-xs transition-colors ${
                                                    isActive
                                                        ? 'bg-accent-soft text-accent font-medium'
                                                        : 'text-fg-muted hover:bg-surface-2 hover:text-fg'
                                                }`}
                                            >
                                                <subItem.icon className="size-3" />
                                                {subItem.title}
                                            </Link>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default ProjectSidebar
