/**
 * Local persistence.
 *
 * The app previously wrote `currentWorkspaceId` to `localStorage` but never
 * read it back, so a reload always dropped you into the same workspace. This
 * module is the single place that touches storage; every call is guarded,
 * because `localStorage` throws in private-mode and sandboxed iframes.
 *
 * Keys are namespaced and versioned — bump `STORAGE_VERSION` when the shape of
 * the stored workspace tree changes, and stale data is ignored instead of
 * crashing the app.
 */
import type { Theme } from '../features/theme/themeSlice'
import type { Workspace } from '../domain/types'
import { dummyUsers, dummyWorkspaces } from '../assets/assets'

// Bumped to 2 when the bundled demo data was replaced: a tree persisted from
// the old fixtures references ids and users that no longer exist.
// Bumped to 3 when `user_1` was renamed: `relinkAssets` re-points images by id
// but keeps stored names, so a tree persisted by an earlier build would keep
// showing the old identity on every task that user is assigned to.
const STORAGE_VERSION = 3
const prefix = `pm:v${STORAGE_VERSION}:`

export const STORAGE_KEYS = {
    theme: 'theme', // unprefixed: matches the key the app already wrote
    currentWorkspaceId: 'currentWorkspaceId', // unprefixed, as above
    workspaces: `${prefix}workspaces`,
} as const

const read = (key: string): string | null => {
    try {
        return window.localStorage.getItem(key)
    } catch {
        return null
    }
}

const write = (key: string, value: string): void => {
    try {
        window.localStorage.setItem(key, value)
    } catch {
        // Storage unavailable or full — persistence is best-effort.
    }
}

const remove = (key: string): void => {
    try {
        window.localStorage.removeItem(key)
    } catch {
        // Ignored, as above.
    }
}

/* ------------------------------ theme ------------------------------ */

export const loadStoredTheme = (): Theme | null => {
    const value = read(STORAGE_KEYS.theme)
    return value === 'light' || value === 'dark' ? value : null
}

export const saveTheme = (theme: Theme): void => write(STORAGE_KEYS.theme, theme)

/* ---------------------------- workspaces --------------------------- */

export const loadStoredWorkspaceId = (): string | null => read(STORAGE_KEYS.currentWorkspaceId)

export const saveCurrentWorkspaceId = (id: string): void => write(STORAGE_KEYS.currentWorkspaceId, id)

/**
 * Re-points image URLs at the current bundle.
 *
 * Avatars and workspace images are imported assets, so their URLs carry a
 * content hash that changes on every production build. A tree persisted by an
 * earlier build would therefore render broken images. Re-linking by id keeps
 * stored data valid across deploys; anything whose id is no longer in the
 * bundle keeps whatever URL it had.
 */
const relinkAssets = (workspaces: Workspace[]): Workspace[] => {
    const imageByUserId = new Map(dummyUsers.map((user) => [user.id, user.image]))
    const imageByWorkspaceId = new Map(dummyWorkspaces.map((w) => [w.id, w.image_url]))

    const relinkUser = <T extends { id: string; image: string }>(user: T): T =>
        imageByUserId.has(user.id) ? { ...user, image: imageByUserId.get(user.id)! } : user

    return workspaces.map((workspace) => ({
        ...workspace,
        image_url: imageByWorkspaceId.get(workspace.id) ?? workspace.image_url,
        owner: workspace.owner ? relinkUser(workspace.owner) : workspace.owner,
        members: workspace.members?.map((member) => ({ ...member, user: relinkUser(member.user) })) ?? [],
        projects:
            workspace.projects?.map((project) => ({
                ...project,
                members: project.members?.map((member) => ({ ...member, user: relinkUser(member.user) })) ?? [],
                tasks:
                    project.tasks?.map((task) =>
                        task.assignee ? { ...task, assignee: relinkUser(task.assignee) } : task
                    ) ?? [],
            })) ?? [],
    }))
}

/**
 * The whole workspace tree, as edited in this browser. Returns `null` when
 * nothing is stored or the stored value is unreadable, so callers fall back to
 * the bundled dummy data.
 */
export const loadStoredWorkspaces = (): Workspace[] | null => {
    const raw = read(STORAGE_KEYS.workspaces)
    if (!raw) return null

    try {
        const parsed: unknown = JSON.parse(raw)
        if (!Array.isArray(parsed) || parsed.length === 0) return null
        return relinkAssets(parsed as Workspace[])
    } catch {
        remove(STORAGE_KEYS.workspaces)
        return null
    }
}

export const saveWorkspaces = (workspaces: Workspace[]): void => {
    try {
        write(STORAGE_KEYS.workspaces, JSON.stringify(workspaces))
    } catch {
        // Circular or oversized payload — skip this write.
    }
}

/** Clears everything this module owns; useful for a "reset demo data" action. */
export const clearPersistedState = (): void => {
    remove(STORAGE_KEYS.workspaces)
    remove(STORAGE_KEYS.currentWorkspaceId)
}
