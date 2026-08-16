import { dummyUsers } from '../assets/assets'
import type { User } from '../domain/types'

/**
 * The signed-in user.
 *
 * There is no auth in this build, so the identity is hardcoded. Every consumer
 * now routes through here — `StatsGrid` used to count "My Tasks" against
 * `currentWorkspace.owner` instead, so the dashboard and the sidebar showed
 * different numbers for the same thing (BUG-14, docs/AUDIT.md).
 *
 * Centralising it means a real auth provider replaces exactly one function.
 */
export type CurrentUser = Pick<User, 'id' | 'email' | 'image'> & { fullName: string }

const SIGNED_IN_USER = dummyUsers[0]

const CURRENT_USER: CurrentUser = {
    id: SIGNED_IN_USER.id,
    email: SIGNED_IN_USER.email,
    image: SIGNED_IN_USER.image,
    fullName: SIGNED_IN_USER.name,
}

export const useCurrentUser = (): CurrentUser => CURRENT_USER
