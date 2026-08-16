import { useMemo, useState } from 'react'
import { UsersIcon, Search, UserPlus, FolderKanbanIcon, ListChecksIcon } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectActiveProjects, selectWorkspaceMembers, selectWorkspaceTasks } from '../features/workspace/selectors'
import { controlSurface } from '../domain/styles'
import type { WorkspaceMember } from '../domain/types'
import InviteMemberDialog from '../components/InviteMemberDialog'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import StatCard from '../components/ui/StatCard'

const Team = () => {
    const members = useAppSelector(selectWorkspaceMembers)
    const tasks = useAppSelector(selectWorkspaceTasks)
    const openProjects = useAppSelector(selectActiveProjects)

    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    const filteredUsers = useMemo(() => {
        const term = searchTerm.toLowerCase()
        return members.filter(
            (member) =>
                member?.user?.name?.toLowerCase().includes(term) || member?.user?.email?.toLowerCase().includes(term)
        )
    }, [members, searchTerm])

    /** Tasks currently assigned to a person, for their card. */
    const taskCounts = useMemo(() => {
        const counts = new Map<string, number>()
        for (const task of tasks) {
            const id = task.assignee?.id ?? task.assigneeId
            if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
        }
        return counts
    }, [tasks])

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-fg">Team</h1>
                    <p className="text-fg-muted text-sm mt-1">Manage team members and their contributions</p>
                </div>
                <Button variant="primary" icon={UserPlus} onClick={() => setIsDialogOpen(true)}>
                    Invite Member
                </Button>
                <InviteMemberDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard icon={UsersIcon} title="Total Members" value={members.length} tone="info" />
                <StatCard
                    icon={FolderKanbanIcon}
                    title="Active Projects"
                    value={openProjects.length}
                    tone="success"
                />
                <StatCard icon={ListChecksIcon} title="Total Tasks" value={tasks.length} tone="purple" />
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle size-4 pointer-events-none" />
                <input
                    placeholder="Search team members…"
                    aria-label="Search team members"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`${controlSurface} pl-9`}
                />
            </div>

            {/* Team Members */}
            {filteredUsers.length === 0 ? (
                <EmptyState
                    icon={UsersIcon}
                    title={members.length === 0 ? 'No team members yet' : 'No members match your search'}
                    description={
                        members.length === 0
                            ? 'Invite team members to start collaborating.'
                            : 'Try adjusting your search term.'
                    }
                    action={
                        members.length === 0 ? (
                            <Button variant="primary" icon={UserPlus} onClick={() => setIsDialogOpen(true)}>
                                Invite Member
                            </Button>
                        ) : undefined
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredUsers.map((member) => (
                        <MemberCard
                            key={member.id}
                            member={member}
                            taskCount={taskCounts.get(member.user.id) ?? 0}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

const MemberCard = ({ member, taskCount }: { member: WorkspaceMember; taskCount: number }) => (
    <Card interactive className="p-5">
        <div className="flex items-start gap-3">
            <Avatar src={member.user.image} name={member.user.name} size="size-11" className="ring-1 ring-line" />
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-fg">{member.user?.name || 'Unknown User'}</p>
                <p className="truncate text-sm text-fg-muted">{member.user.email}</p>
            </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
            <Badge tone={member.role === 'ADMIN' ? 'purple' : 'neutral'}>{member.role || 'MEMBER'}</Badge>
            <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
                <ListChecksIcon className="size-3.5" />
                {taskCount} task{taskCount === 1 ? '' : 's'}
            </span>
        </div>
    </Card>
)

export default Team
