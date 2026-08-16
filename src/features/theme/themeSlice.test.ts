import { describe, expect, it } from 'vitest'
import reducer, { hydrateTheme, setTheme, toggleTheme, type ThemeState } from './themeSlice'

const state = (theme: ThemeState['theme']): ThemeState => ({ theme })

describe('themeSlice', () => {
    it('starts on the light theme', () => {
        expect(reducer(undefined, { type: '@@INIT' })).toEqual({ theme: 'light' })
    })

    it('flips between light and dark', () => {
        expect(reducer(state('light'), toggleTheme())).toEqual({ theme: 'dark' })
        expect(reducer(state('dark'), toggleTheme())).toEqual({ theme: 'light' })
    })

    it('sets an explicit theme', () => {
        expect(reducer(state('light'), setTheme('dark'))).toEqual({ theme: 'dark' })
    })

    it('hydrates from a persisted value', () => {
        expect(reducer(state('light'), hydrateTheme('dark'))).toEqual({ theme: 'dark' })
    })

    it('ignores a missing or unrecognised persisted value', () => {
        expect(reducer(state('dark'), hydrateTheme(null))).toEqual({ theme: 'dark' })
        expect(reducer(state('dark'), hydrateTheme('sepia' as 'light'))).toEqual({ theme: 'dark' })
    })

    it('does not touch the DOM or storage (side effects live in listeners)', () => {
        document.documentElement.className = ''
        reducer(state('light'), toggleTheme())
        expect(document.documentElement.className).toBe('')
    })
})
