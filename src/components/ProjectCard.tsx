import { Link } from 'react-router-dom'
import { CalendarIcon, ListChecksIcon } from 'lucide-react'
import { formatDate } from '../domain/dates'
import { priorityTone, projectStatusTone } from '../domain/styles'
import { PROJECT_STATUS_LABELS } from '../domain/constants'
import type { Project } from '../domain/types'
import { AvatarStack } from './ui/Avatar'
import Badge from './ui/Badge'
import Card from './ui/Card'
import ProgressBar from './ui/ProgressBar'

interface ProjectCardProps {
    project: Project
}

const ProjectCard = ({ project }: ProjectCardProps) => {
    const doneCount = project.tasks.filter((task) => task.status === 'DONE').length

    return (
        <Card
            as={Link}
            interactive
            to={`/projectsDetail?id=${project.id}&tab=tasks`}
            className="group flex flex-col p-5"
        >
            <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="min-w-0 flex-1 truncate font-semibold text-fg transition-colors group-hover:text-accent">
                    {project.name}
                </h3>
                <Badge tone={projectStatusTone[project.status]}>{PROJECT_STATUS_LABELS[project.status]}</Badge>
            </div>

            <p className="mb-5 line-clamp-2 min-h-10 text-sm text-fg-muted">
                {project.description || 'No description'}
            </p>

            <div className="mt-auto space-y-4">
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-fg-subtle">Progress</span>
                        <span className="font-medium tabular-nums text-fg-muted">{project.progress || 0}%</span>
                    </div>
                    <ProgressBar value={project.progress} />
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                    <AvatarStack
                        people={project.members.map((member) => ({
                            id: member.id,
                            name: member.user.name,
                            image: member.user.image,
                        }))}
                    />

                    <div className="flex items-center gap-3 text-xs text-fg-subtle">
                        <span className="flex items-center gap-1" title={`${doneCount} of ${project.tasks.length} tasks done`}>
                            <ListChecksIcon className="size-3.5" />
                            {doneCount}/{project.tasks.length}
                        </span>
                        {project.end_date && (
                            <span className="flex items-center gap-1">
                                <CalendarIcon className="size-3.5" />
                                {formatDate(project.end_date, 'MMM d')}
                            </span>
                        )}
                        <Badge tone={priorityTone[project.priority]} size="xs">
                            {project.priority}
                        </Badge>
                    </div>
                </div>
            </div>
        </Card>
    )
}

export default ProjectCard
