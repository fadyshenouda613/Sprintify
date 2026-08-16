import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderOpenIcon, SearchIcon, UserIcon, XIcon, type LucideIcon } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectProjects, selectWorkspaceMembers } from '../features/workspace/selectors'
import { GROUP_LABELS, searchWorkspace, type SearchResult, type SearchResultKind } from '../domain/search'
import { controlSurface, taskTypeTone, toneText } from '../domain/styles'
import { TASK_TYPE_ICONS } from './ui/icons'

const KIND_ICONS: Record<Exclude<SearchResultKind, 'task'>, LucideIcon> = {
    project: FolderOpenIcon,
    member: UserIcon,
}

const ResultIcon = ({ result }: { result: SearchResult }) => {
    if (result.kind === 'task' && result.task) {
        const Icon = TASK_TYPE_ICONS[result.task.type]
        return <Icon className={`size-4 flex-shrink-0 ${toneText[taskTypeTone[result.task.type]]}`} />
    }

    const Icon = KIND_ICONS[result.kind as Exclude<SearchResultKind, 'task'>]
    return <Icon className="size-4 flex-shrink-0 text-fg-subtle" />
}

/**
 * The navbar search box. It was previously an input with no handler at all —
 * decoration that looked like a feature (docs/AUDIT.md, "Dead controls").
 */
const GlobalSearch = () => {
    const navigate = useNavigate()
    const projects = useAppSelector(selectProjects)
    const members = useAppSelector(selectWorkspaceMembers)

    const [query, setQuery] = useState('')
    const [isOpen, setIsOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(0)
    const containerRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const results = useMemo(() => searchWorkspace(query, projects, members), [query, projects, members])

    useEffect(() => setActiveIndex(0), [query])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) setIsOpen(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // "/" focuses the search from anywhere, as long as you are not already typing.
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== '/' || event.metaKey || event.ctrlKey) return
            const target = event.target as HTMLElement
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) return
            event.preventDefault()
            inputRef.current?.focus()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [])

    const goTo = (result: SearchResult) => {
        navigate(result.to)
        setQuery('')
        setIsOpen(false)
        inputRef.current?.blur()
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            setIsOpen(false)
            inputRef.current?.blur()
            return
        }
        if (results.length === 0) return

        if (event.key === 'ArrowDown') {
            event.preventDefault()
            setActiveIndex((prev) => (prev + 1) % results.length)
        } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActiveIndex((prev) => (prev - 1 + results.length) % results.length)
        } else if (event.key === 'Enter') {
            event.preventDefault()
            goTo(results[activeIndex])
        }
    }

    const showPanel = isOpen && query.trim().length > 0
    let lastKind: SearchResultKind | null = null

    return (
        <div ref={containerRef} className="relative w-full max-w-md">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle size-4 pointer-events-none" />
            <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={showPanel}
                aria-controls="global-search-results"
                aria-label="Search projects, tasks and people"
                placeholder="Search projects, tasks, people…"
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value)
                    setIsOpen(true)
                }}
                onFocus={() => setIsOpen(true)}
                onKeyDown={handleKeyDown}
                className={`${controlSurface} pl-9 ${query ? 'pr-9' : 'pr-12'}`}
            />

            {query ? (
                <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                        setQuery('')
                        inputRef.current?.focus()
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-fg-subtle hover:text-fg hover:bg-surface-2"
                >
                    <XIcon className="size-3.5" />
                </button>
            ) : (
                <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden sm:block rounded border border-line px-1.5 py-0.5 text-[10px] text-fg-subtle pointer-events-none">
                    /
                </kbd>
            )}

            {showPanel && (
                <div
                    id="global-search-results"
                    role="listbox"
                    className="absolute z-50 mt-2 w-full max-h-96 overflow-y-auto rounded-card border border-line bg-surface shadow-pop p-1.5"
                >
                    {results.length === 0 ? (
                        <p className="px-3 py-6 text-center text-sm text-fg-muted">
                            No results for “{query.trim()}”
                        </p>
                    ) : (
                        results.map((result, index) => {
                            const showHeading = result.kind !== lastKind
                            lastKind = result.kind

                            return (
                                <div key={`${result.kind}-${result.id}`}>
                                    {showHeading && (
                                        <p className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
                                            {GROUP_LABELS[result.kind]}
                                        </p>
                                    )}
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={index === activeIndex}
                                        onMouseEnter={() => setActiveIndex(index)}
                                        onClick={() => goTo(result)}
                                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-control text-left transition-colors ${
                                            index === activeIndex ? 'bg-accent-soft' : 'hover:bg-surface-2'
                                        }`}
                                    >
                                        <ResultIcon result={result} />
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm text-fg truncate">{result.title}</span>
                                            <span className="block text-xs text-fg-subtle truncate">
                                                {result.subtitle}
                                            </span>
                                        </span>
                                    </button>
                                </div>
                            )
                        })
                    )}
                </div>
            )}
        </div>
    )
}

export default GlobalSearch
