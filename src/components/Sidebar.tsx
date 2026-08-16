import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { NavLink } from 'react-router-dom'
import { FolderOpenIcon, LayoutDashboardIcon, SettingsIcon, UsersIcon } from 'lucide-react'
import MyTasksSidebar from './MyTasksSidebar'
import ProjectSidebar from './ProjectsSidebar'
import WorkspaceDropdown from './WorkspaceDropdown'
import WorkspaceSettingsDialog from './WorkspaceSettingsDialog'
import logo from '../assets/logo.png'

interface SidebarProps {
    isSidebarOpen: boolean
    setIsSidebarOpen: Dispatch<SetStateAction<boolean>>
}

const MENU_ITEMS = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboardIcon },
    { name: 'Projects', href: '/projects', icon: FolderOpenIcon },
    { name: 'Team', href: '/team', icon: UsersIcon },
] as const

const ITEM_BASE =
    'relative flex w-full items-center gap-3 rounded-control px-3 py-2 text-sm transition-colors duration-150'
const ITEM_IDLE = 'text-fg-muted hover:bg-surface-2 hover:text-fg'
const ITEM_ACTIVE = 'bg-accent-soft text-accent font-medium'

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }: SidebarProps) => {
    const sidebarRef = useRef<HTMLElement>(null)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
                setIsSidebarOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [setIsSidebarOpen])

    return (
        <aside
            ref={sidebarRef}
            className={`z-10 flex h-screen min-w-68 flex-col border-r border-line bg-surface transition-[left] duration-200 max-sm:absolute ${
                isSidebarOpen ? 'left-0' : '-left-full'
            }`}
        >
            <div className="flex items-center gap-2.5 border-b border-line px-5 py-3.5">
                <img src={logo} alt="" className="size-7 rounded-control" />
                <span className="truncate text-base font-semibold tracking-tight text-fg">Sprintify</span>
            </div>

            <WorkspaceDropdown />

            <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto pb-6">
                <nav className="px-3 pt-1">
                    {MENU_ITEMS.map((item) => (
                        <NavLink
                            to={item.href}
                            key={item.name}
                            end={item.href === '/'}
                            className={({ isActive }) => `${ITEM_BASE} ${isActive ? ITEM_ACTIVE : ITEM_IDLE}`}
                        >
                            {({ isActive }) => (
                                <>
                                    {isActive && (
                                        <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-accent" />
                                    )}
                                    <item.icon size={16} />
                                    <span className="truncate">{item.name}</span>
                                </>
                            )}
                        </NavLink>
                    ))}

                    <button
                        type="button"
                        onClick={() => setIsSettingsOpen(true)}
                        className={`${ITEM_BASE} ${ITEM_IDLE}`}
                    >
                        <SettingsIcon size={16} />
                        <span className="truncate">Settings</span>
                    </button>
                </nav>

                <MyTasksSidebar />
                <ProjectSidebar />
            </div>

            <WorkspaceSettingsDialog open={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </aside>
    )
}

export default Sidebar
