/**
 * Date helpers.
 *
 * The dummy data stores dates as ISO strings, and components passed those
 * strings straight into date-fns. That works (date-fns v4 funnels strings
 * through `new Date(...)`) but is untyped and easy to get wrong, so parsing is
 * centralised here instead.
 */
import { format, isBefore, isSameDay } from 'date-fns'
import type { ISODateString, Task } from './types'

export type DateLike = ISODateString | number | Date

export const toDate = (value: DateLike): Date => (value instanceof Date ? value : new Date(value))

/** `format` that accepts the ISO strings used throughout the dummy data. */
export const formatDate = (value: DateLike, pattern: string): string => format(toDate(value), pattern)

/** Stable `yyyy-MM-dd` key for grouping tasks by day. */
export const dayKey = (value: DateLike): string => format(toDate(value), 'yyyy-MM-dd')

export const isSameDate = (a: DateLike, b: DateLike): boolean => isSameDay(toDate(a), toDate(b))

export const isBeforeDate = (a: DateLike, b: DateLike): boolean => isBefore(toDate(a), toDate(b))

/** A task is overdue when its due date has passed and it is not DONE. */
export const isOverdue = (task: Pick<Task, 'due_date' | 'status'>, now: DateLike = new Date()): boolean =>
    Boolean(task.due_date) && isBeforeDate(task.due_date, now) && task.status !== 'DONE'

/** `yyyy-MM-dd` value for an `<input type="date">`. */
export const toDateInputValue = (value: DateLike): string => format(toDate(value), 'yyyy-MM-dd')
