import { useState } from 'react'
import { Plus } from 'lucide-react'
import StatsGrid from '../components/StatsGrid'
import ProjectOverview from '../components/ProjectOverview'
import RecentActivity from '../components/RecentActivity'
import TasksSummary from '../components/TasksSummary'
import CreateProjectDialog from '../components/CreateProjectDialog'
import Button from '../components/ui/Button'
import { useCurrentUser } from '../hooks/useCurrentUser'

/** "Good morning" / "Good afternoon" / "Good evening" for the current hour. */
const greeting = (hour = new Date().getHours()): string => {
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
}

const Dashboard = () => {
    const user = useCurrentUser()
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-fg">
                        {greeting()}, {user.fullName.split(' ')[0]}
                    </h1>
                    <p className="text-fg-muted text-sm mt-1">
                        Here's what's happening with your projects today.
                    </p>
                </div>

                <Button variant="primary" icon={Plus} onClick={() => setIsDialogOpen(true)}>
                    New Project
                </Button>

                <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
            </div>

            <StatsGrid />

            <div className="grid lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 space-y-6">
                    <ProjectOverview />
                    <RecentActivity />
                </div>
                <TasksSummary />
            </div>
        </div>
    )
}

export default Dashboard
