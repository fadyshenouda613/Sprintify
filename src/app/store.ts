import { configureStore } from '@reduxjs/toolkit'
import workspaceReducer, {
    type WorkspaceState,
} from '../features/workspace/workspaceSlice'
import themeReducer from '../features/theme/themeSlice'
import { dummyWorkspaces } from '../assets/assets'
import { loadStoredTheme, loadStoredWorkspaceId, loadStoredWorkspaces } from '../lib/persistence'
import { listenerMiddleware } from './listeners'

/**
 * Rehydrates the workspace slice from `localStorage`.
 *
 * Falls back to the bundled dummy data whenever nothing is stored, and to the
 * same default workspace as before when the stored id no longer exists.
 */
const preloadedWorkspaceState = (): WorkspaceState => {
    const workspaces = loadStoredWorkspaces() ?? dummyWorkspaces
    const storedId = loadStoredWorkspaceId()

    return {
        workspaces,
        currentWorkspace:
            (storedId ? workspaces.find((w) => w.id === storedId) : undefined) ?? workspaces[1] ?? workspaces[0] ?? null,
        loading: false,
    }
}

export const store = configureStore({
    reducer: {
        workspace: workspaceReducer,
        theme: themeReducer,
    },
    preloadedState: {
        workspace: preloadedWorkspaceState(),
        theme: { theme: loadStoredTheme() ?? 'light' },
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listenerMiddleware.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
