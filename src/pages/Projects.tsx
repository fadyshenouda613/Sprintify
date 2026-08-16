import { useMemo, useState } from 'react'
import { Plus, Search, FolderOpen, XIcon } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectProjects } from '../features/workspace/selectors'
import { PROJECT_PRIORITY_FILTER_OPTIONS, PROJECT_STATUS_FILTER_OPTIONS } from '../domain/constants'
import { controlSurface } from '../domain/styles'
import type { Priority, ProjectStatus } from '../domain/types'
import ProjectCard from '../components/ProjectCard'
import CreateProjectDialog from '../components/CreateProjectDialog'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'

interface ProjectFilters {
    status: ProjectStatus | 'ALL'
    priority: Priority | 'ALL'
}

const NO_FILTERS: ProjectFilters = { status: 'ALL', priority: 'ALL' }

export default function Projects() {
    const projects = useAppSelector(selectProjects)

    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [filters, setFilters] = useState<ProjectFilters>(NO_FILTERS)

    const isFiltered = searchTerm !== '' || filters.status !== 'ALL' || filters.priority !== 'ALL'

    // Derived from props/state, so it is computed during render rather than
    // mirrored into a second `useState` by an effect.
    const filteredProjects = useMemo(() => {
        const term = searchTerm.toLowerCase()

        return projects.filter((project) => {
            const matchesSearch =
                !term ||
                project.name.toLowerCase().includes(term) ||
                project.description?.toLowerCase().includes(term)

            return (
                matchesSearch &&
                (filters.status === 'ALL' || project.status === filters.status) &&
                (filters.priority === 'ALL' || project.priority === filters.priority)
            )
        })
    }, [projects, searchTerm, filters])

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-fg">Projects</h1>
                    <p className="text-fg-muted text-sm mt-1">
                        {projects.length} project{projects.length === 1 ? '' : 's'} in this workspace
                    </p>
                </div>
                <Button variant="primary" icon={Plus} onClick={() => setIsDialogOpen(true)}>
                    New Project
                </Button>
                <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-3">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle size-4 pointer-events-none" />
                    <input
                        onChange={(e) => setSearchTerm(e.target.value)}
                        value={searchTerm}
                        aria-label="Search projects"
                        className={`${controlSurface} pl-9`}
                        placeholder="Search projects…"
                    />
                </div>
                <select
                    value={filters.status}
                    aria-label="Filter by status"
                    onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value as ProjectFilters['status'] }))}
                    className={`${controlSurface} md:w-44`}
                >
                    {PROJECT_STATUS_FILTER_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <select
                    value={filters.priority}
                    aria-label="Filter by priority"
                    onChange={(e) =>
                        setFilters((prev) => ({ ...prev, priority: e.target.value as ProjectFilters['priority'] }))
                    }
                    className={`${controlSurface} md:w-44`}
                >
                    {PROJECT_PRIORITY_FILTER_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                {isFiltered && (
                    <Button
                        variant="ghost"
                        icon={XIcon}
                        onClick={() => {
                            setSearchTerm('')
                            setFilters(NO_FILTERS)
                        }}
                    >
                        Reset
                    </Button>
                )}
            </div>

            {/* Projects Grid */}
            {filteredProjects.length === 0 ? (
                <EmptyState
                    icon={FolderOpen}
                    title={isFiltered ? 'No projects match your filters' : 'No projects yet'}
                    description={
                        isFiltered
                            ? 'Try a different search term or clear the filters.'
                            : 'Create your first project to get started.'
                    }
                    action={
                        isFiltered ? (
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setSearchTerm('')
                                    setFilters(NO_FILTERS)
                                }}
                            >
                                Clear filters
                            </Button>
                        ) : (
                            <Button variant="primary" icon={Plus} onClick={() => setIsDialogOpen(true)}>
                                Create Project
                            </Button>
                        )
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredProjects.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </div>
            )}
        </div>
    )
}
