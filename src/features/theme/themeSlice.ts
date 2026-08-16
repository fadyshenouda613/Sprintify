import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Theme = 'light' | 'dark'

export interface ThemeState {
    theme: Theme
}

const initialState: ThemeState = {
    theme: 'light',
}

/**
 * Reducers here are pure. Writing to `localStorage` and toggling the `dark`
 * class on `<html>` — which used to happen *inside* these reducers — now lives
 * in `themeListener.ts`, so the slice can be tested without a DOM.
 */
const themeSlice = createSlice({
    name: 'theme',
    initialState,
    reducers: {
        toggleTheme: (state) => {
            state.theme = state.theme === 'light' ? 'dark' : 'light'
        },
        setTheme: (state, action: PayloadAction<Theme>) => {
            state.theme = action.payload
        },
        /** Applies a previously persisted theme; ignores anything unrecognised. */
        hydrateTheme: (state, action: PayloadAction<Theme | null | undefined>) => {
            if (action.payload === 'light' || action.payload === 'dark') {
                state.theme = action.payload
            }
        },
    },
})

export const { toggleTheme, setTheme, hydrateTheme } = themeSlice.actions
export default themeSlice.reducer
