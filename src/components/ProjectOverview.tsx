import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, FolderOpen, Plus } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectProjects } from '../features/workspace/selectors'
import { formatDate } from '../domain/dates'
import { priorityTone, projectStatusTone } from '../domain/styles'
import { PROJECT_STATUS_LABELS } from '../domain/constants'
import CreateProjectDialog from './CreateProjectDialog'
import { AvatarStack } from './ui/Avatar'
import Badge from './ui/Badge'
import Button from './ui/Button'
import Card from './ui/Card'
import EmptyState from './ui/EmptyState'
import ProgressBar from './ui/ProgressBar'

const ProjectOverview = () => {
    const projects = useAppSelector(selectProjects)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    return (
        <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="font-semibold text-fg">Project Overview</h2>
                <Link
                    to="/projects"
                    className="flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-accent"
                >
                    View all <ArrowRight className="size-3.5" />
                </Link>
            </div>

            {projects.length === 0 ? (
                <>
                    <EmptyState
                        icon={FolderOpen}
                        title="No projects yet"
                        description="Create your first project to get started."
                        action={
                            <Button variant="primary" icon={Plus} onClick={() => setIsDialogOpen(true)}>
                                Create your first project
                            </Button>
                        }
                    />
                    <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
                </>
            ) : (
                <div className="divide-y divide-line">
                    {projects.slice(0, 5).map((project) => (
                        <Link
                            key={project.id}
                            to={`/projectsDetail?id=${project.id}&tab=tasks`}
                            className="block px-5 py-4 transition-colors hover:bg-surface-2"
                        >
                            <div className="mb-3 flex items-start justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <h3 className="truncate font-medium text-fg">{project.name}</h3>
                                    <p className="mt-0.5 line-clamp-1 text-sm text-fg-muted">
                                        {project.description || 'No description'}
                                    </p>
                                </div>
                                <div className="flex flex-shrink-0 items-center gap-2">
                                    <Badge tone={priorityTone[project.priority]} size="xs">
                                        {project.priority}
                                    </Badge>
                                    <Badge tone={projectStatusTone[project.status]}>
                                        {PROJECT_STATUS_LABELS[project.status]}
                                    </Badge>
                                </div>
                            </div>

                            <div className="mb-2.5 flex items-center justify-between gap-4 text-xs text-fg-subtle">
                                <AvatarStack
                                    people={project.members.map((member) => ({
                                        id: member.id,
                                        name: member.user.name,
                                        image: member.user.image,
                                    }))}
                                    size="size-5"
                                />
                                {project.end_date && (
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="size-3" />
                                        {formatDate(project.end_date, 'MMM d, yyyy')}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                <ProgressBar value={project.progress} className="flex-1" />
                                <span className="text-xs tabular-nums text-fg-muted">{project.progress || 0}%</span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </Card>
    )
}

export default ProjectOverview
