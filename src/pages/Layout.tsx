import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useAppSelector } from '../app/hooks'
import { selectWorkspaceLoading } from '../features/workspace/selectors'

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const loading = useAppSelector(selectWorkspaceLoading)

    // The theme is read from storage when the store is created and applied in
    // main.tsx before the first paint, so no mount effect is needed here.

    return (
        <div className="flex bg-canvas text-fg">
            <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />

            {/* Scrim behind the sidebar on mobile. */}
            {isSidebarOpen && (
                <div
                    className="sm:hidden fixed inset-0 z-[5] bg-black/40 backdrop-blur-[2px]"
                    aria-hidden
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <div className="flex-1 flex flex-col h-screen min-w-0">
                <Navbar setIsSidebarOpen={setIsSidebarOpen} />
                <main className="flex-1 p-6 xl:p-10 xl:px-16 overflow-y-auto">
                    {loading ? <PageSkeleton /> : <Outlet />}
                </main>
            </div>
        </div>
    )
}

export default Layout
