import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    clearPersistedState,
    loadStoredTheme,
    loadStoredWorkspaceId,
    loadStoredWorkspaces,
    saveCurrentWorkspaceId,
    saveTheme,
    saveWorkspaces,
    STORAGE_KEYS,
} from './persistence'
import { dummyWorkspaces } from '../assets/assets'

describe('persistence', () => {
    beforeEach(() => {
        window.localStorage.clear()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('theme', () => {
        it('round-trips a theme', () => {
            saveTheme('dark')
            expect(loadStoredTheme()).toBe('dark')
        })

        it('returns null for a missing or invalid value', () => {
            expect(loadStoredTheme()).toBeNull()
            window.localStorage.setItem(STORAGE_KEYS.theme, 'sepia')
            expect(loadStoredTheme()).toBeNull()
        })
    })

    describe('current workspace id', () => {
        it('round-trips the id', () => {
            saveCurrentWorkspaceId('org_2')
            expect(loadStoredWorkspaceId()).toBe('org_2')
        })
    })

    describe('workspaces', () => {
        it('round-trips the workspace tree', () => {
            saveWorkspaces(dummyWorkspaces)

            const loaded = loadStoredWorkspaces()
            expect(loaded?.map((w) => w.id)).toEqual(dummyWorkspaces.map((w) => w.id))
            expect(loaded?.[0].projects[0].tasks[0].title).toBe(dummyWorkspaces[0].projects[0].tasks[0].title)
        })

        it('returns null when nothing is stored', () => {
            expect(loadStoredWorkspaces()).toBeNull()
        })

        it('discards unparseable data instead of throwing', () => {
            window.localStorage.setItem(STORAGE_KEYS.workspaces, '{not json')

            expect(loadStoredWorkspaces()).toBeNull()
            expect(window.localStorage.getItem(STORAGE_KEYS.workspaces)).toBeNull()
        })

        it('ignores a stored empty list', () => {
            window.localStorage.setItem(STORAGE_KEYS.workspaces, '[]')
            expect(loadStoredWorkspaces()).toBeNull()
        })

        it('re-links image URLs to the current bundle', () => {
            // Simulates a tree persisted by an earlier build, whose hashed asset
            // URLs no longer resolve.
            const stale = structuredClone(dummyWorkspaces)
            stale[0].image_url = '/assets/old-hash.png'
            stale[0].owner.image = '/assets/old-avatar.svg'
            stale[0].members[0].user.image = '/assets/old-avatar.svg'
            stale[0].projects[0].tasks[0].assignee!.image = '/assets/old-avatar.svg'
            window.localStorage.setItem(STORAGE_KEYS.workspaces, JSON.stringify(stale))

            const loaded = loadStoredWorkspaces()!

            expect(loaded[0].image_url).toBe(dummyWorkspaces[0].image_url)
            expect(loaded[0].owner.image).toBe(dummyWorkspaces[0].owner.image)
            expect(loaded[0].members[0].user.image).toBe(dummyWorkspaces[0].members[0].user.image)
            expect(loaded[0].projects[0].tasks[0].assignee?.image).toBe(
                dummyWorkspaces[0].projects[0].tasks[0].assignee?.image
            )
        })
    })

    it('survives localStorage being unavailable', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('SecurityError')
        })
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('QuotaExceededError')
        })

        expect(() => saveTheme('dark')).not.toThrow()
        expect(loadStoredTheme()).toBeNull()
        expect(loadStoredWorkspaces()).toBeNull()
    })

    it('clears everything it owns', () => {
        saveWorkspaces(dummyWorkspaces)
        saveCurrentWorkspaceId('org_1')

        clearPersistedState()

        expect(loadStoredWorkspaces()).toBeNull()
        expect(loadStoredWorkspaceId()).toBeNull()
    })
})
