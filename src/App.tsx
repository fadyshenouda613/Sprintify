import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './pages/Layout'
import Dashboard from './pages/Dashboard'
import { PageSkeleton } from './components/ui/Skeleton'

// Split off the routes the app does not need on first paint. `ProjectDetails`
// pulls in recharts (the heaviest dependency) through its analytics tab, so
// keeping it out of the entry chunk is what makes the initial load smaller.
const Projects = lazy(() => import('./pages/Projects'))
const Team = lazy(() => import('./pages/Team'))
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'))
const TaskDetails = lazy(() => import('./pages/TaskDetails'))

const lazyRoute = (element: React.ReactNode) => <Suspense fallback={<PageSkeleton />}>{element}</Suspense>

const App = () => (
    <>
        {/* Toasts inherit the theme tokens; the library's defaults are a white
            card that is unreadable against the dark canvas. */}
        <Toaster
            position="bottom-right"
            toastOptions={{
                style: {
                    background: 'var(--surface)',
                    color: 'var(--fg)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.625rem',
                    fontSize: '0.875rem',
                    boxShadow: '0 12px 40px -8px rgb(0 0 0 / 0.25)',
                },
            }}
        />
        <Routes>
            <Route path="/" element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="team" element={lazyRoute(<Team />)} />
                <Route path="projects" element={lazyRoute(<Projects />)} />
                <Route path="projectsDetail" element={lazyRoute(<ProjectDetails />)} />
                <Route path="taskDetails" element={lazyRoute(<TaskDetails />)} />
            </Route>
        </Routes>
    </>
)

export default App
