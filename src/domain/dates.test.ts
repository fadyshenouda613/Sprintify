import { describe, expect, it } from 'vitest'
import { dayKey, formatDate, isBeforeDate, isOverdue, isSameDate, toDate, toDateInputValue } from './dates'

const ISO = '2025-10-31T10:30:00.000Z'

describe('toDate', () => {
    it('parses ISO strings and passes Dates through', () => {
        expect(toDate(ISO).toISOString()).toBe(ISO)

        const date = new Date(ISO)
        expect(toDate(date)).toBe(date)
    })

    it('accepts timestamps', () => {
        expect(toDate(Date.parse(ISO)).toISOString()).toBe(ISO)
    })
})

describe('formatDate / dayKey / toDateInputValue', () => {
    it('formats ISO strings without the caller pre-parsing them', () => {
        // Formatting is local-time, so compare against a locally built date.
        const local = new Date(2025, 9, 31)
        expect(formatDate(local, 'dd MMMM')).toBe('31 October')
        expect(dayKey(local)).toBe('2025-10-31')
        expect(toDateInputValue(local)).toBe('2025-10-31')
    })
})

describe('isSameDate / isBeforeDate', () => {
    it('compares by calendar day, ignoring the time of day', () => {
        // Built in local time: `isSameDay` works on local calendar days, so a
        // UTC literal here would flip the result depending on the test machine.
        expect(isSameDate(new Date(2025, 9, 31, 0, 0), new Date(2025, 9, 31, 23, 0))).toBe(true)
        expect(isSameDate(new Date(2025, 9, 31, 23, 0), new Date(2025, 10, 1, 0, 30))).toBe(false)
    })

    it('compares instants for ordering', () => {
        expect(isBeforeDate('2025-10-01T00:00:00.000Z', '2025-10-02T00:00:00.000Z')).toBe(true)
        expect(isBeforeDate('2025-10-03T00:00:00.000Z', '2025-10-02T00:00:00.000Z')).toBe(false)
    })
})

describe('isOverdue', () => {
    const now = new Date('2025-11-15T12:00:00.000Z')

    it('is true for a past due date on an unfinished task', () => {
        expect(isOverdue({ due_date: '2025-11-01T00:00:00.000Z', status: 'TODO' }, now)).toBe(true)
        expect(isOverdue({ due_date: '2025-11-01T00:00:00.000Z', status: 'IN_PROGRESS' }, now)).toBe(true)
    })

    it('is false once the task is DONE', () => {
        expect(isOverdue({ due_date: '2025-11-01T00:00:00.000Z', status: 'DONE' }, now)).toBe(false)
    })

    it('is false for a future due date', () => {
        expect(isOverdue({ due_date: '2025-12-01T00:00:00.000Z', status: 'TODO' }, now)).toBe(false)
    })

    it('is false when there is no due date', () => {
        expect(isOverdue({ due_date: '', status: 'TODO' }, now)).toBe(false)
    })
})
