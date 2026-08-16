/**
 * Tailwind class tokens for domain enums.
 *
 * Previously this file exported six *different* colour scales for the same
 * concepts, because each screen's copy-pasted map was preserved verbatim during
 * the TypeScript migration — LOW priority rendered red and HIGH green on the
 * tasks table, and the exact reverse on the project overview.
 *
 * There is now one scale per concept, expressed as a semantic *tone* rather than
 * a class string. Components map a domain value to a tone and hand it to
 * `<Badge>`; only `TONE_CLASSES` below knows what a tone looks like.
 */
import type { Priority, ProjectStatus, TaskStatus, TaskType } from './types'

/* ------------------------------------------------------------------ *
 * Tones
 * ------------------------------------------------------------------ */

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'purple'

/*
 * `success` is teal, not emerald, and `info` is blue, not sky: the app's accent
 * is now emerald, so an emerald "Done" badge would read as a primary action, and
 * a teal `success` sitting next to a sky `info` leaves too little hue between
 * them. Teal → blue keeps every tone distinguishable from the accent and from
 * each other.
 */

/** Soft filled treatment — the badge/pill look. */
export const toneBadge: Record<Tone, string> = {
    neutral: 'bg-surface-2 text-fg-muted ring-1 ring-inset ring-line',
    accent: 'bg-accent-soft text-accent ring-1 ring-inset ring-accent/25',
    success: 'bg-teal-500/12 text-teal-700 dark:text-teal-300 ring-1 ring-inset ring-teal-500/25',
    warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-500/25',
    danger: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 ring-1 ring-inset ring-rose-500/25',
    info: 'bg-blue-500/12 text-blue-700 dark:text-blue-300 ring-1 ring-inset ring-blue-500/25',
    purple: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 ring-1 ring-inset ring-violet-500/25',
}

/** Icon/text tint only, no background. */
export const toneText: Record<Tone, string> = {
    neutral: 'text-fg-subtle',
    accent: 'text-accent',
    success: 'text-teal-600 dark:text-teal-400',
    warning: 'text-amber-600 dark:text-amber-400',
    danger: 'text-rose-600 dark:text-rose-400',
    info: 'text-blue-600 dark:text-blue-400',
    purple: 'text-violet-600 dark:text-violet-400',
}

/** Solid fill — dots, progress bars, calendar accents. */
export const toneSolid: Record<Tone, string> = {
    neutral: 'bg-fg-subtle',
    accent: 'bg-accent',
    success: 'bg-teal-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-blue-500',
    purple: 'bg-violet-500',
}

/** Tinted chip behind an icon, as used by the stat tiles. */
export const toneIconChip: Record<Tone, string> = {
    neutral: 'bg-surface-2 text-fg-muted',
    accent: 'bg-accent/10 text-accent',
    success: 'bg-teal-500/10 text-teal-500',
    warning: 'bg-amber-500/10 text-amber-500',
    danger: 'bg-rose-500/10 text-rose-500',
    info: 'bg-blue-500/10 text-blue-500',
    purple: 'bg-violet-500/10 text-violet-500',
}

/** Left border on a card, e.g. the calendar's task cards. */
export const toneBorder: Record<Tone, string> = {
    neutral: 'border-line-strong',
    accent: 'border-accent',
    success: 'border-teal-500',
    warning: 'border-amber-500',
    danger: 'border-rose-500',
    info: 'border-blue-500',
    purple: 'border-violet-500',
}

/* ------------------------------------------------------------------ *
 * Domain value → tone
 * ------------------------------------------------------------------ */

export const projectStatusTone: Record<ProjectStatus, Tone> = {
    PLANNING: 'neutral',
    ACTIVE: 'success',
    ON_HOLD: 'warning',
    COMPLETED: 'info',
    CANCELLED: 'danger',
}

export const taskStatusTone: Record<TaskStatus, Tone> = {
    TODO: 'neutral',
    IN_PROGRESS: 'warning',
    DONE: 'success',
}

/**
 * One priority scale for the whole app: severity rises with the value.
 * This replaces `priorityBadge` / `priorityChartColor` (which ran red → green,
 * i.e. backwards) and `priorityDot` / `priorityBorder` (which ran the other way).
 */
export const priorityTone: Record<Priority, Tone> = {
    LOW: 'neutral',
    MEDIUM: 'warning',
    HIGH: 'danger',
}

export const taskTypeTone: Record<TaskType, Tone> = {
    TASK: 'neutral',
    BUG: 'danger',
    FEATURE: 'info',
    IMPROVEMENT: 'purple',
    OTHER: 'warning',
}

/** Fallback for a value outside the union — the persisted tree is user-editable. */
export const FALLBACK_TONE: Tone = 'neutral'

/* ------------------------------------------------------------------ *
 * Charts
 * ------------------------------------------------------------------ */

/**
 * Recharts takes literal colours, not classes. Kept here so the charts stay in
 * step with the palette above; the analytics panel reads theme-aware axis
 * colours from the CSS variables at render time.
 *
 * These five are deliberately the 600-level steps rather than the brighter 500s:
 * that lightness range is the only one that clears the categorical checks against
 * *both* the light (#ffffff) and dark (#171717) chart surfaces, so one fixed order
 * serves both themes. Verified with the dataviz palette validator — lightness
 * band, chroma floor, CVD separation, normal-vision separation and ≥3:1 contrast
 * all pass in each mode. Assign in order; never cycle a sixth hue in.
 */
export const CHART_SERIES_COLORS = ['#059669', '#3b82f6', '#d97706', '#8b5cf6', '#e11d48'] as const

/* ------------------------------------------------------------------ *
 * Shared surface classes
 * ------------------------------------------------------------------ */

/**
 * The card treatment. Prefer the `<Card>` primitive; this string exists for the
 * handful of places that need the classes on an element Card cannot render.
 */
export const cardSurface = 'bg-surface border border-line rounded-card shadow-card'

/** Form control (input/select/textarea) shared by every dialog and filter bar. */
export const controlSurface =
    'w-full rounded-control bg-surface border border-line px-3 py-2 text-sm text-fg ' +
    'placeholder:text-fg-subtle transition-colors hover:border-line-strong ' +
    'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 ' +
    'disabled:cursor-not-allowed disabled:opacity-60'
