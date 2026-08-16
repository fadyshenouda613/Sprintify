import { useMemo } from 'react'
import { useAppSelector } from '../app/hooks'
import type { Theme } from '../features/theme/themeSlice'

/**
 * Resolved values of the theme's CSS variables.
 *
 * Charts are the one place that cannot use Tailwind classes — recharts takes
 * literal colour strings for axes, grids and tooltips. Reading them from the
 * same custom properties keeps the charts in step with the rest of the UI
 * instead of the hardcoded zinc hexes the analytics panel used to carry, which
 * were nearly invisible in dark mode.
 */
export interface ThemeColors {
    fg: string
    fgMuted: string
    line: string
    surface: string
    accent: string
}

/** Used when there is no DOM to read from — SSR, and jsdom without the stylesheet. */
const FALLBACKS: Record<Theme, ThemeColors> = {
    light: {
        fg: '#171717',
        fgMuted: '#666666',
        line: '#e5e5e5',
        surface: '#ffffff',
        accent: '#047857',
    },
    dark: {
        fg: '#fafafa',
        fgMuted: '#a3a3a3',
        line: '#404040',
        surface: '#171717',
        accent: '#34d399',
    },
}

const readVar = (styles: CSSStyleDeclaration, name: string, fallback: string): string =>
    styles.getPropertyValue(name).trim() || fallback

/**
 * Takes the theme as an argument rather than closing over it: the resolved
 * colours genuinely differ per theme, and it supplies the matching fallback
 * when the variables cannot be read.
 */
const resolveThemeColors = (theme: Theme): ThemeColors => {
    const fallback = FALLBACKS[theme]
    if (typeof window === 'undefined') return fallback

    const styles = window.getComputedStyle(document.documentElement)

    return {
        fg: readVar(styles, '--fg', fallback.fg),
        fgMuted: readVar(styles, '--fg-muted', fallback.fgMuted),
        line: readVar(styles, '--border', fallback.line),
        surface: readVar(styles, '--surface', fallback.surface),
        accent: readVar(styles, '--accent', fallback.accent),
    }
}

export const useThemeColors = (): ThemeColors => {
    // Re-resolved when the theme flips, since the variables change with it.
    const theme = useAppSelector((state) => state.theme.theme)

    return useMemo(() => resolveThemeColors(theme), [theme])
}
