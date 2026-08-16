import type { Dispatch, SetStateAction } from 'react'
import { PanelLeft, MoonIcon, SunIcon } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { toggleTheme } from '../features/theme/themeSlice'
import { useCurrentUser } from '../hooks/useCurrentUser'
import GlobalSearch from './GlobalSearch'
import Avatar from './ui/Avatar'
import Button from './ui/Button'

interface NavbarProps {
    setIsSidebarOpen: Dispatch<SetStateAction<boolean>>
}

const Navbar = ({ setIsSidebarOpen }: NavbarProps) => {
    const dispatch = useAppDispatch()
    const theme = useAppSelector((state) => state.theme.theme)
    const user = useCurrentUser()

    return (
        <header className="sticky top-0 z-20 w-full flex-shrink-0 border-b border-line bg-canvas/80 backdrop-blur-md px-6 xl:px-16 py-3">
            <div className="flex items-center justify-between gap-4 max-w-6xl mx-auto">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Toggle sidebar"
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                        className="sm:hidden"
                        icon={PanelLeft}
                    />
                    <GlobalSearch />
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                        onClick={() => dispatch(toggleTheme())}
                        icon={theme === 'light' ? MoonIcon : SunIcon}
                    />
                    <Avatar src={user.image} name={user.fullName} size="size-8" className="ring-1 ring-line" />
                </div>
            </div>
        </header>
    )
}

export default Navbar
