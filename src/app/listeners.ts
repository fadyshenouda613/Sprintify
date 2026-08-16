/**
 * Side effects that used to live inside reducers.
 *
 * Reducers must be pure — they can run twice under Immer/StrictMode and are
 * replayed by the Redux devtools. DOM writes and `localStorage` access happen
 * here instead, triggered by the same actions as before.
 */
import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { hydrateTheme, setTheme, toggleTheme, type Theme } from '../features/theme/themeSlice'
import {
    addProject,
    addProjectMember,
    addTask,
    addWorkspace,
    addWorkspaceMember,
    deleteTask,
    deleteWorkspace,
    setCurrentWorkspace,
    setWorkspaces,
    updateProject,
    updateTask,
    updateWorkspace,
} from '../features/workspace/workspaceSlice'
import { saveCurrentWorkspaceId, saveTheme, saveWorkspaces } from '../lib/persistence'
import type { RootState } from './store'

export const listenerMiddleware = createListenerMiddleware()

/** Keeps `<html class="dark">` in sync with the store and persists the choice. */
const applyTheme = (theme: Theme): void => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
}

listenerMiddleware.startListening({
    matcher: isAnyOf(toggleTheme, setTheme, hydrateTheme),
    effect: (_action, api) => {
        const { theme } = (api.getState() as RootState).theme
        applyTheme(theme)
        saveTheme(theme)
    },
})

listenerMiddleware.startListening({
    actionCreator: setCurrentWorkspace,
    effect: (action) => {
        saveCurrentWorkspaceId(action.payload)
    },
})

/**
 * Persist the workspace tree whenever anything in it changes.
 *
 * This list is explicit, so a new mutating action that is not added here will
 * silently fail to survive a reload.
 */
listenerMiddleware.startListening({
    matcher: isAnyOf(
        setWorkspaces,
        addWorkspace,
        updateWorkspace,
        deleteWorkspace,
        addWorkspaceMember,
        addProject,
        updateProject,
        addProjectMember,
        addTask,
        updateTask,
        deleteTask
    ),
    effect: (_action, api) => {
        saveWorkspaces((api.getState() as RootState).workspace.workspaces)
    },
})
