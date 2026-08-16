import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Dialog from './Dialog'

/**
 * Mirrors how every real caller uses `Dialog`: controlled fields in the body and
 * an *inline* `onClose`, so the prop's identity changes on every keystroke.
 * That instability is what used to re-run the focus trap and yank the caret from
 * the description back to the name field.
 */
const FormDialog = ({ onClose = () => {} }: { onClose?: () => void }) => {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    return (
        <Dialog open onClose={() => onClose()} title="Create new project">
            <label htmlFor="name">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} />

            <label htmlFor="description">Description</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
        </Dialog>
    )
}

describe('Dialog', () => {
    it('keeps focus in the field being typed into', async () => {
        const user = userEvent.setup()
        render(<FormDialog />)

        const description = screen.getByLabelText('Description')
        await user.click(description)
        await user.type(description, 'hello world')

        expect(description).toHaveValue('hello world')
        expect(description).toHaveFocus()
        expect(screen.getByLabelText('Name')).toHaveValue('')
    })

    it('focuses the first form control on open, not the close button', () => {
        render(<FormDialog />)

        expect(screen.getByLabelText('Name')).toHaveFocus()
    })

    it('falls back to the close button when the body has no controls', () => {
        render(
            <Dialog open onClose={() => {}} title="Notice">
                <p>Nothing to interact with.</p>
            </Dialog>
        )

        expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()
    })

    it('honours an explicit data-autofocus target', () => {
        render(
            <Dialog open onClose={() => {}} title="Create new project">
                <label htmlFor="name">Name</label>
                <input id="name" defaultValue="" />
                <label htmlFor="notes">Notes</label>
                <textarea id="notes" data-autofocus defaultValue="" />
            </Dialog>
        )

        expect(screen.getByLabelText('Notes')).toHaveFocus()
    })

    it('closes on Escape even after the body has re-rendered', async () => {
        const user = userEvent.setup()
        const onClose = vi.fn()
        render(<FormDialog onClose={onClose} />)

        // Re-render once so a stale `onClose` capture would show up here.
        await user.type(screen.getByLabelText('Description'), 'x')
        await user.keyboard('{Escape}')

        expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('locks page scroll while open and restores it on unmount', () => {
        const { unmount } = render(<FormDialog />)
        expect(document.body.style.overflow).toBe('hidden')

        unmount()
        expect(document.body.style.overflow).toBe('')
    })
})
