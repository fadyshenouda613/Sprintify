/**
 * Bundled demo data.
 *
 * One fictional company — Northwind Digital — with three workspaces, fourteen
 * people, twelve projects and their tasks. The shape mirrors `schema.prisma`
 * with the relations embedded (`workspace.owner`, `task.assignee`,
 * `member.user`), because the app reads those directly.
 *
 * The tree is built from compact seeds through the helpers below rather than
 * written out as literal JSON: ids stay predictable, every embedded relation is
 * filled in the same way, and an assignee can never drift out of a project's
 * member list.
 */
import type {
    Comment,
    ISODateString,
    Priority,
    Project,
    ProjectMember,
    ProjectStatus,
    Task,
    TaskStatus,
    TaskType,
    User,
    Workspace,
    WorkspaceMember,
    WorkspaceRole,
} from '../domain/types'
import workspace_img_default from './workspace_img_default.png'

/* --------------------------------- images -------------------------------- */

/**
 * Initials avatar as an inline SVG data URI.
 *
 * Avoids shipping one file per person; `Avatar` only ever needs a `src` string,
 * and a data URI has no content hash to go stale between builds.
 */
const avatar = (initials: string, from: string, to: string): string => {
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">` +
        `<defs><linearGradient id="g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">` +
        `<stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>` +
        `<rect width="100" height="100" fill="url(#g)"/>` +
        `<text x="50" y="50" dy="0.35em" text-anchor="middle" fill="#ffffff" font-size="38" font-weight="600" ` +
        `font-family="Inter, Segoe UI, Helvetica, Arial, sans-serif">${initials}</text></svg>`
    return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** Rounded-square workspace mark, same idea as `avatar`. */
const workspaceLogo = (label: string, from: string, to: string): string => {
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">` +
        `<defs><linearGradient id="g" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">` +
        `<stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>` +
        `<rect width="120" height="120" rx="28" fill="url(#g)"/>` +
        `<text x="60" y="60" dy="0.35em" text-anchor="middle" fill="#ffffff" font-size="44" font-weight="700" ` +
        `letter-spacing="1" font-family="Inter, Segoe UI, Helvetica, Arial, sans-serif">${label}</text></svg>`
    return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const assets = {
    workspace_img_default,
}

/* --------------------------------- dates --------------------------------- */

/** `'2026-08-11 14:20'` (time optional) → an ISO-8601 timestamp. */
const at = (value: string): ISODateString => {
    const [day, time = '09:00'] = value.split(' ')
    return `${day}T${time}:00.000Z`
}

/* --------------------------------- people -------------------------------- */

interface UserSeed {
    id: string
    name: string
    email: string
    initials: string
    from: string
    to: string
    joined: string
}

const USER_SEEDS: UserSeed[] = [
    { id: 'user_1', name: 'Fady Shenouda', email: 'fady.shenouda@northwind.io', initials: 'FS', from: '#7C3AED', to: '#4C1D95', joined: '2023-04-11' },
    { id: 'user_2', name: 'Diego Ferreira', email: 'diego.ferreira@northwind.io', initials: 'DF', from: '#0EA5E9', to: '#075985', joined: '2022-09-05' },
    { id: 'user_3', name: 'Priya Raghunathan', email: 'priya.raghunathan@northwind.io', initials: 'PR', from: '#F97316', to: '#9A3412', joined: '2021-06-28' },
    { id: 'user_4', name: 'Ellis Nakamura', email: 'ellis.nakamura@northwind.io', initials: 'EN', from: '#10B981', to: '#065F46', joined: '2021-11-15' },
    { id: 'user_5', name: 'Sofia Marchetti', email: 'sofia.marchetti@northwind.io', initials: 'SM', from: '#EC4899', to: '#9D174D', joined: '2023-01-09' },
    { id: 'user_6', name: 'Tobias Lindqvist', email: 'tobias.lindqvist@northwind.io', initials: 'TL', from: '#6366F1', to: '#312E81', joined: '2022-03-21' },
    { id: 'user_7', name: 'Nadia Haddad', email: 'nadia.haddad@northwind.io', initials: 'NH', from: '#F59E0B', to: '#92400E', joined: '2020-08-03' },
    { id: 'user_8', name: 'Marcus Bell', email: 'marcus.bell@northwind.io', initials: 'MB', from: '#14B8A6', to: '#115E59', joined: '2024-02-19' },
    { id: 'user_9', name: 'Yuki Tanaka', email: 'yuki.tanaka@northwind.io', initials: 'YT', from: '#EF4444', to: '#7F1D1D', joined: '2023-07-24' },
    { id: 'user_10', name: 'Ruth Adeyemi', email: 'ruth.adeyemi@northwind.io', initials: 'RA', from: '#8B5CF6', to: '#5B21B6', joined: '2020-02-10' },
    { id: 'user_11', name: 'Ivan Petrov', email: 'ivan.petrov@northwind.io', initials: 'IP', from: '#06B6D4', to: '#155E75', joined: '2022-05-30' },
    { id: 'user_12', name: 'Clara Beaumont', email: 'clara.beaumont@northwind.io', initials: 'CB', from: '#D946EF', to: '#86198F', joined: '2024-06-17' },
    { id: 'user_13', name: 'Samir Qureshi', email: 'samir.qureshi@northwind.io', initials: 'SQ', from: '#22C55E', to: '#14532D', joined: '2023-10-02' },
    { id: 'user_14', name: 'Hana Kovac', email: 'hana.kovac@northwind.io', initials: 'HK', from: '#3B82F6', to: '#1E3A8A', joined: '2025-01-13' },
]

export const dummyUsers: User[] = USER_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    email: seed.email,
    image: avatar(seed.initials, seed.from, seed.to),
    createdAt: at(`${seed.joined} 08:30`),
    updatedAt: at(`${seed.joined} 08:30`),
}))

const usersById = new Map(dummyUsers.map((user) => [user.id, user]))

const user = (id: string): User => {
    const found = usersById.get(id)
    if (!found) throw new Error(`Unknown demo user: ${id}`)
    return found
}

/* -------------------------------- builders ------------------------------- */

const comment = (id: string, authorId: string, content: string, createdAt: string): Comment => {
    const author = user(authorId)
    return {
        id,
        content,
        user: { id: author.id, name: author.name, image: author.image },
        createdAt: at(createdAt),
    }
}

interface TaskSeed {
    id: string
    title: string
    description: string
    status: TaskStatus
    type: TaskType
    priority: Priority
    assignee: string
    due: string
    created: string
    updated: string
    comments?: Comment[]
}

interface ProjectSeed {
    id: string
    name: string
    description: string
    priority: Priority
    status: ProjectStatus
    start: string
    end: string
    lead: string
    progress: number
    created: string
    updated: string
    members: string[]
    tasks: TaskSeed[]
}

interface WorkspaceSeed {
    id: string
    name: string
    slug: string
    description: string
    label: string
    from: string
    to: string
    ownerId: string
    created: string
    updated: string
    /** Workspace members as `[userId, role]`; the owner is included here too. */
    members: [string, WorkspaceRole][]
    projects: ProjectSeed[]
}

const buildTask = (projectId: string, seed: TaskSeed): Task => ({
    id: seed.id,
    projectId,
    title: seed.title,
    description: seed.description,
    status: seed.status,
    type: seed.type,
    priority: seed.priority,
    assigneeId: seed.assignee,
    due_date: at(seed.due),
    createdAt: at(seed.created),
    updatedAt: at(seed.updated),
    assignee: user(seed.assignee),
    comments: seed.comments ?? [],
})

const buildProject = (workspaceId: string, seed: ProjectSeed): Project => {
    const members: ProjectMember[] = seed.members.map((userId) => ({
        id: `pm_${seed.id}_${userId}`,
        userId,
        projectId: seed.id,
        user: user(userId),
    }))

    // A task assigned to a non-member renders without an avatar and cannot be
    // reassigned from the UI, so catch it here rather than in the browser.
    const memberIds = new Set(seed.members)
    for (const task of seed.tasks) {
        if (!memberIds.has(task.assignee)) {
            throw new Error(`Task "${task.title}" is assigned to a non-member of ${seed.name}`)
        }
    }

    return {
        id: seed.id,
        name: seed.name,
        description: seed.description,
        priority: seed.priority,
        status: seed.status,
        start_date: at(seed.start),
        end_date: at(seed.end),
        team_lead: seed.lead,
        workspaceId,
        progress: seed.progress,
        createdAt: at(seed.created),
        updatedAt: at(seed.updated),
        tasks: seed.tasks.map((task) => buildTask(seed.id, task)),
        members,
    }
}

const buildWorkspace = (seed: WorkspaceSeed): Workspace => ({
    id: seed.id,
    name: seed.name,
    slug: seed.slug,
    description: seed.description,
    settings: {},
    ownerId: seed.ownerId,
    image_url: workspaceLogo(seed.label, seed.from, seed.to),
    createdAt: at(seed.created),
    updatedAt: at(seed.updated),
    members: seed.members.map(([userId, role]) => ({
        id: `wsm_${seed.id}_${userId}`,
        userId,
        workspaceId: seed.id,
        message: '',
        role,
        user: user(userId),
    })) satisfies WorkspaceMember[],
    projects: seed.projects.map((project) => buildProject(seed.id, project)),
    owner: user(seed.ownerId),
})

/* ---------------------------------- data --------------------------------- */

const WORKSPACE_SEEDS: WorkspaceSeed[] = [
    {
        id: 'org_1',
        name: 'Product Engineering',
        slug: 'product-engineering',
        description: 'Customer-facing apps, the shared design system, and everything that ships with a version number.',
        label: 'PE',
        from: '#7C3AED',
        to: '#4338CA',
        ownerId: 'user_3',
        created: '2025-08-04 10:15',
        updated: '2026-08-14 16:42',
        members: [
            ['user_3', 'ADMIN'],
            ['user_1', 'ADMIN'],
            ['user_2', 'MEMBER'],
            ['user_5', 'MEMBER'],
            ['user_6', 'MEMBER'],
            ['user_9', 'MEMBER'],
            ['user_11', 'MEMBER'],
            ['user_12', 'MEMBER'],
        ],
        projects: [
            {
                id: 'proj_orbit',
                name: 'Orbit Mobile App 3.0',
                description:
                    'Ground-up rebuild of the Orbit iOS and Android apps on React Native, with offline-first sync and a shared component layer.',
                priority: 'HIGH',
                status: 'ACTIVE',
                start: '2026-03-02',
                end: '2026-11-27',
                lead: 'user_3',
                progress: 72,
                created: '2026-02-24 11:05',
                updated: '2026-08-14 16:42',
                members: ['user_1', 'user_2', 'user_3', 'user_5', 'user_9', 'user_12'],
                tasks: [
                    {
                        id: 'task_orbit_01',
                        title: 'Offline sync conflict resolution',
                        description:
                            'Last-write-wins loses edits when two devices go offline on the same record. Move to a per-field merge with a conflict banner.',
                        status: 'IN_PROGRESS',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_2',
                        due: '2026-08-28',
                        created: '2026-07-06 09:20',
                        updated: '2026-08-14 16:42',
                        comments: [
                            comment(
                                'cmt_orbit_01_1',
                                'user_3',
                                'Product is fine with a banner as long as we never silently drop a field. Please add a metric for how often merges fire.',
                                '2026-08-11 10:12'
                            ),
                            comment(
                                'cmt_orbit_01_2',
                                'user_2',
                                'Merge path is done for notes and tags. Attachments still need a decision — leaning towards keeping both copies.',
                                '2026-08-14 16:40'
                            ),
                        ],
                    },
                    {
                        id: 'task_orbit_02',
                        title: 'Biometric login on Android 15',
                        description: 'Adopt the new BiometricPrompt API and fall back to the PIN sheet on unsupported devices.',
                        status: 'DONE',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_9',
                        due: '2026-07-10',
                        created: '2026-05-19 13:40',
                        updated: '2026-07-09 17:05',
                    },
                    {
                        id: 'task_orbit_03',
                        title: 'Crash on cold start after a locale change',
                        description:
                            'Changing the system language while the app is backgrounded leaves a stale translation bundle and the app dies on relaunch. Reproduces on iOS 18 and 19.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'HIGH',
                        assignee: 'user_1',
                        due: '2026-08-21',
                        created: '2026-08-10 08:55',
                        updated: '2026-08-13 09:31',
                        comments: [
                            comment(
                                'cmt_orbit_03_1',
                                'user_9',
                                'Sentry has 214 events in the last week, all from devices that switched locale. Grouping looks clean.',
                                '2026-08-12 15:22'
                            ),
                        ],
                    },
                    {
                        id: 'task_orbit_04',
                        title: 'Cut the download below 18 MB',
                        description: 'Split the icon set, drop the unused animation library, and enable Hermes bytecode precompilation.',
                        status: 'IN_PROGRESS',
                        type: 'IMPROVEMENT',
                        priority: 'MEDIUM',
                        assignee: 'user_5',
                        due: '2026-09-18',
                        created: '2026-06-30 14:10',
                        updated: '2026-08-12 11:48',
                    },
                    {
                        id: 'task_orbit_05',
                        title: 'Deep links from push notifications',
                        description: 'Route a notification tap straight to the record it refers to, including when the app is cold.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_12',
                        due: '2026-09-30',
                        created: '2026-07-28 10:35',
                        updated: '2026-08-06 12:15',
                    },
                    {
                        id: 'task_orbit_06',
                        title: 'Accessibility pass on VoiceOver labels',
                        description: 'Every interactive element needs a label, a role, and a sensible focus order. Audit the top twelve screens.',
                        status: 'TODO',
                        type: 'IMPROVEMENT',
                        priority: 'HIGH',
                        assignee: 'user_1',
                        due: '2026-10-09',
                        created: '2026-08-03 09:05',
                        updated: '2026-08-11 14:20',
                    },
                    {
                        id: 'task_orbit_07',
                        title: 'Move analytics onto the new event schema',
                        description: 'Replace the ad-hoc event names with the catalogue the data team publishes from Ledger.',
                        status: 'DONE',
                        type: 'TASK',
                        priority: 'LOW',
                        assignee: 'user_3',
                        due: '2026-06-26',
                        created: '2026-05-11 15:25',
                        updated: '2026-06-25 16:50',
                    },
                    {
                        id: 'task_orbit_08',
                        title: 'App Store and Play Store submission checklist',
                        description: 'Privacy nutrition labels, data-safety form, screenshots for the new device sizes, and a phased release plan.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'MEDIUM',
                        assignee: 'user_3',
                        due: '2026-11-13',
                        created: '2026-08-05 11:40',
                        updated: '2026-08-05 11:40',
                    },
                ],
            },
            {
                id: 'proj_nova',
                name: 'Nova Design System',
                description:
                    'Shared component library, design tokens, and documentation site backing every Northwind product surface.',
                priority: 'MEDIUM',
                status: 'ACTIVE',
                start: '2026-01-12',
                end: '2026-12-18',
                lead: 'user_5',
                progress: 48,
                created: '2026-01-07 09:30',
                updated: '2026-08-13 15:02',
                members: ['user_1', 'user_3', 'user_5', 'user_9', 'user_12'],
                tasks: [
                    {
                        id: 'task_nova_01',
                        title: 'Token pipeline from Figma to CSS variables',
                        description: 'Publish design tokens on merge so engineering never hand-copies a hex value again.',
                        status: 'IN_PROGRESS',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_5',
                        due: '2026-08-24',
                        created: '2026-06-15 10:00',
                        updated: '2026-08-13 15:02',
                        comments: [
                            comment(
                                'cmt_nova_01_1',
                                'user_12',
                                'Naming is settled: category.role.state. I updated the Figma variables to match this morning.',
                                '2026-08-13 09:47'
                            ),
                        ],
                    },
                    {
                        id: 'task_nova_02',
                        title: 'Dark theme contrast fixes',
                        description: 'Sixteen token pairs fall below 4.5:1 in dark mode. Re-derive the muted foreground ramp.',
                        status: 'DONE',
                        type: 'BUG',
                        priority: 'MEDIUM',
                        assignee: 'user_12',
                        due: '2026-07-03',
                        created: '2026-06-02 13:15',
                        updated: '2026-07-02 16:30',
                    },
                    {
                        id: 'task_nova_03',
                        title: 'Data table with virtual scrolling',
                        description: 'Sorting, column pinning, and row selection at ten thousand rows without dropping frames.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_1',
                        due: '2026-09-25',
                        created: '2026-07-21 11:20',
                        updated: '2026-08-10 10:05',
                    },
                    {
                        id: 'task_nova_04',
                        title: 'Document the form field anatomy',
                        description: 'Label, hint, error, and required marker — one page covering spacing, order, and the accessible wiring.',
                        status: 'IN_PROGRESS',
                        type: 'TASK',
                        priority: 'LOW',
                        assignee: 'user_12',
                        due: '2026-08-31',
                        created: '2026-07-14 14:45',
                        updated: '2026-08-12 09:18',
                    },
                    {
                        id: 'task_nova_05',
                        title: 'Delete the legacy grid mixins',
                        description: 'Four products still import them. Migrate the call sites, then remove the file for good.',
                        status: 'TODO',
                        type: 'IMPROVEMENT',
                        priority: 'LOW',
                        assignee: 'user_9',
                        due: '2026-10-16',
                        created: '2026-08-04 16:10',
                        updated: '2026-08-04 16:10',
                    },
                    {
                        id: 'task_nova_06',
                        title: 'Toast stacking order breaks in Safari',
                        description: 'Third and later toasts render behind the modal overlay. Suspect the stacking context created by the backdrop filter.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'MEDIUM',
                        assignee: 'user_9',
                        due: '2026-08-20',
                        created: '2026-08-07 09:55',
                        updated: '2026-08-11 17:26',
                    },
                    {
                        id: 'task_nova_07',
                        title: 'Publish v2.0 to the internal registry',
                        description: 'Changelog, codemod for the renamed props, and a two-week overlap where v1 still resolves.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'MEDIUM',
                        assignee: 'user_5',
                        due: '2026-12-04',
                        created: '2026-08-01 10:30',
                        updated: '2026-08-01 10:30',
                    },
                ],
            },
            {
                id: 'proj_pulse',
                name: 'Pulse Analytics Dashboard',
                description:
                    'Self-serve product analytics for customer success, built straight on top of the Ledger warehouse.',
                priority: 'HIGH',
                status: 'PLANNING',
                start: '2026-08-03',
                end: '2027-03-31',
                lead: 'user_3',
                progress: 12,
                created: '2026-07-22 13:00',
                updated: '2026-08-15 11:20',
                members: ['user_1', 'user_2', 'user_3', 'user_6', 'user_11'],
                tasks: [
                    {
                        id: 'task_pulse_01',
                        title: 'Define the metric catalogue',
                        description: 'Agree one definition each for activation, retention, and expansion before anyone writes a query.',
                        status: 'IN_PROGRESS',
                        type: 'TASK',
                        priority: 'HIGH',
                        assignee: 'user_3',
                        due: '2026-08-27',
                        created: '2026-08-03 09:45',
                        updated: '2026-08-15 11:20',
                        comments: [
                            comment(
                                'cmt_pulse_01_1',
                                'user_11',
                                'Retention has three competing definitions in the old reports. I listed them in the doc — we should pick one and deprecate the rest loudly.',
                                '2026-08-10 13:05'
                            ),
                            comment(
                                'cmt_pulse_01_2',
                                'user_3',
                                'Agreed. Going with rolling 28-day active. I will take the deprecation note to the CS leads on Thursday.',
                                '2026-08-15 11:18'
                            ),
                        ],
                    },
                    {
                        id: 'task_pulse_02',
                        title: 'Prototype the funnel builder',
                        description: 'Drag-and-drop steps, a breakdown dimension, and a live preview against a sampled dataset.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_1',
                        due: '2026-09-11',
                        created: '2026-08-05 10:20',
                        updated: '2026-08-12 15:40',
                    },
                    {
                        id: 'task_pulse_03',
                        title: 'Query cost model for the warehouse',
                        description: 'Estimate credits per dashboard load and decide what gets pre-aggregated versus queried live.',
                        status: 'TODO',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_11',
                        due: '2026-09-04',
                        created: '2026-08-06 14:30',
                        updated: '2026-08-14 09:12',
                    },
                    {
                        id: 'task_pulse_04',
                        title: 'Pick a charting library',
                        description: 'Weighed bundle size, accessibility, and theming. Recorded the decision and the two runners-up.',
                        status: 'DONE',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_6',
                        due: '2026-08-07',
                        created: '2026-07-24 11:15',
                        updated: '2026-08-07 16:00',
                    },
                    {
                        id: 'task_pulse_05',
                        title: 'Row-level permissions spike',
                        description: 'A CS rep must only see accounts in their book. Compare warehouse-side policies against filtering in the API.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_2',
                        due: '2026-10-02',
                        created: '2026-08-11 09:40',
                        updated: '2026-08-11 09:40',
                    },
                    {
                        id: 'task_pulse_06',
                        title: 'Stakeholder review deck',
                        description: 'Scope, the three screens we are committing to, and what deliberately lands in phase two.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_3',
                        due: '2026-09-18',
                        created: '2026-08-13 16:25',
                        updated: '2026-08-13 16:25',
                    },
                ],
            },
            {
                id: 'proj_relay',
                name: 'Relay Notification Service',
                description:
                    'Unified email, SMS, and push delivery with templating, per-user preferences, and provider failover. Shipped and handed to platform.',
                priority: 'MEDIUM',
                status: 'COMPLETED',
                start: '2025-11-10',
                end: '2026-05-29',
                lead: 'user_2',
                progress: 100,
                created: '2025-11-04 10:00',
                updated: '2026-05-29 17:30',
                members: ['user_2', 'user_3', 'user_6', 'user_9'],
                tasks: [
                    {
                        id: 'task_relay_01',
                        title: 'Template versioning and rollback',
                        description: 'Every template edit is a new immutable version; rollback is a pointer move, not a re-edit.',
                        status: 'DONE',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_6',
                        due: '2026-04-17',
                        created: '2026-02-09 11:30',
                        updated: '2026-04-16 15:45',
                    },
                    {
                        id: 'task_relay_02',
                        title: 'SMS provider failover',
                        description: 'Health-check the primary provider and drain to the secondary without duplicating in-flight sends.',
                        status: 'DONE',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_2',
                        due: '2026-03-20',
                        created: '2026-01-19 09:50',
                        updated: '2026-03-19 18:10',
                    },
                    {
                        id: 'task_relay_03',
                        title: 'Preference centre UI',
                        description: 'One page where a user chooses channel and frequency per notification category.',
                        status: 'DONE',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_9',
                        due: '2026-04-30',
                        created: '2026-03-02 13:20',
                        updated: '2026-04-29 16:05',
                    },
                    {
                        id: 'task_relay_04',
                        title: 'Duplicate sends during retry storms',
                        description: 'A provider timeout that still delivered caused a second send on retry. Fixed with an idempotency key per message.',
                        status: 'DONE',
                        type: 'BUG',
                        priority: 'HIGH',
                        assignee: 'user_2',
                        due: '2026-02-13',
                        created: '2026-01-28 08:40',
                        updated: '2026-02-12 14:55',
                    },
                    {
                        id: 'task_relay_05',
                        title: 'Handover runbook to the platform team',
                        description: 'Alert routing, provider credentials rotation, and the three failure modes worth paging for.',
                        status: 'DONE',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_3',
                        due: '2026-05-22',
                        created: '2026-05-04 10:10',
                        updated: '2026-05-21 12:35',
                    },
                ],
            },
        ],
    },
    {
        id: 'org_2',
        name: 'Platform & Infrastructure',
        slug: 'platform-infrastructure',
        description: 'The runtime, the pipelines, and the guardrails every product team builds on top of.',
        label: 'PI',
        from: '#0EA5E9',
        to: '#0F766E',
        ownerId: 'user_4',
        created: '2025-07-14 09:00',
        updated: '2026-08-15 14:05',
        members: [
            ['user_4', 'ADMIN'],
            ['user_7', 'ADMIN'],
            ['user_2', 'MEMBER'],
            ['user_6', 'MEMBER'],
            ['user_8', 'MEMBER'],
            ['user_11', 'MEMBER'],
            ['user_13', 'MEMBER'],
        ],
        projects: [
            {
                id: 'proj_bedrock',
                name: 'Bedrock Kubernetes Migration',
                description:
                    'Move the remaining VM-hosted services onto EKS with GitOps deployments, autoscaling, and a documented rollback path.',
                priority: 'HIGH',
                status: 'ACTIVE',
                start: '2026-02-16',
                end: '2026-10-30',
                lead: 'user_4',
                progress: 58,
                created: '2026-02-09 10:20',
                updated: '2026-08-15 14:05',
                members: ['user_4', 'user_7', 'user_8', 'user_11', 'user_13'],
                tasks: [
                    {
                        id: 'task_bedrock_01',
                        title: 'Migrate the billing service',
                        description:
                            'Last stateful service on the old fleet. Needs a maintenance window, a dual-write period, and a verified restore before cutover.',
                        status: 'IN_PROGRESS',
                        type: 'TASK',
                        priority: 'HIGH',
                        assignee: 'user_11',
                        due: '2026-08-25',
                        created: '2026-06-22 09:15',
                        updated: '2026-08-15 14:05',
                        comments: [
                            comment(
                                'cmt_bedrock_01_1',
                                'user_4',
                                'Finance signed off on a Sunday 02:00–04:00 window. Please have the rollback rehearsed before then, not written down after.',
                                '2026-08-09 11:30'
                            ),
                            comment(
                                'cmt_bedrock_01_2',
                                'user_11',
                                'Dual-write has been running clean for six days, zero drift. Rehearsing the rollback on staging Tuesday.',
                                '2026-08-15 14:02'
                            ),
                        ],
                    },
                    {
                        id: 'task_bedrock_02',
                        title: 'Cluster autoscaler tuning',
                        description: 'Scale-up lags the morning traffic ramp by about four minutes. Warm a small buffer pool and revisit the thresholds.',
                        status: 'IN_PROGRESS',
                        type: 'IMPROVEMENT',
                        priority: 'MEDIUM',
                        assignee: 'user_7',
                        due: '2026-09-08',
                        created: '2026-07-13 15:40',
                        updated: '2026-08-13 10:25',
                    },
                    {
                        id: 'task_bedrock_03',
                        title: 'Argo CD app-of-apps layout',
                        description: 'One root application per environment, with per-service children generated from the repo structure.',
                        status: 'DONE',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_13',
                        due: '2026-06-19',
                        created: '2026-04-27 11:05',
                        updated: '2026-06-18 17:15',
                    },
                    {
                        id: 'task_bedrock_04',
                        title: 'Pods evicted under memory pressure overnight',
                        description:
                            'Nightly batch jobs and the API share a node group; the batch pods have no limits and push the API out. Reproduced twice this week.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'HIGH',
                        assignee: 'user_8',
                        due: '2026-08-19',
                        created: '2026-08-08 07:50',
                        updated: '2026-08-14 08:40',
                        comments: [
                            comment(
                                'cmt_bedrock_04_1',
                                'user_7',
                                'Quick fix is a taint plus a dedicated node group for batch. Proper fix is limits on those jobs — both are worth doing.',
                                '2026-08-12 09:35'
                            ),
                        ],
                    },
                    {
                        id: 'task_bedrock_05',
                        title: 'Blue/green rollout for the API gateway',
                        description: 'Shift traffic in ten-percent steps with an automatic abort on the error-rate SLO.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_4',
                        due: '2026-09-29',
                        created: '2026-07-30 13:10',
                        updated: '2026-08-11 16:20',
                    },
                    {
                        id: 'task_bedrock_06',
                        title: 'Decommission the legacy VM fleet',
                        description: 'Snapshot, thirty-day retention, then terminate. Twenty-two instances across two regions.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'MEDIUM',
                        assignee: 'user_11',
                        due: '2026-10-23',
                        created: '2026-08-04 10:45',
                        updated: '2026-08-04 10:45',
                    },
                    {
                        id: 'task_bedrock_07',
                        title: 'Terraform module for node groups',
                        description: 'One module, versioned and tagged, replacing the four copy-pasted variants across environments.',
                        status: 'DONE',
                        type: 'TASK',
                        priority: 'LOW',
                        assignee: 'user_13',
                        due: '2026-05-15',
                        created: '2026-03-30 09:25',
                        updated: '2026-05-14 15:50',
                    },
                    {
                        id: 'task_bedrock_08',
                        title: 'Disaster recovery game day',
                        description: 'Lose a full availability zone on purpose during business hours and measure how long recovery actually takes.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'MEDIUM',
                        assignee: 'user_7',
                        due: '2026-10-09',
                        created: '2026-08-06 11:55',
                        updated: '2026-08-12 13:40',
                    },
                ],
            },
            {
                id: 'proj_sentinel',
                name: 'Sentinel Security Hardening',
                description:
                    'Close the findings from the Q1 penetration test and get the platform to SOC 2 Type II readiness.',
                priority: 'HIGH',
                status: 'ACTIVE',
                start: '2026-04-06',
                end: '2026-12-11',
                lead: 'user_7',
                progress: 34,
                created: '2026-03-30 14:00',
                updated: '2026-08-14 12:10',
                members: ['user_2', 'user_4', 'user_7', 'user_8', 'user_13'],
                tasks: [
                    {
                        id: 'task_sentinel_01',
                        title: 'Rotate all long-lived service credentials',
                        description: 'Forty-one static keys found in the audit. Replace with short-lived tokens where the provider supports it.',
                        status: 'IN_PROGRESS',
                        type: 'TASK',
                        priority: 'HIGH',
                        assignee: 'user_8',
                        due: '2026-08-21',
                        created: '2026-06-08 09:30',
                        updated: '2026-08-14 12:10',
                    },
                    {
                        id: 'task_sentinel_02',
                        title: 'Enforce MFA on the admin console',
                        description: 'Hardware keys for administrators, TOTP for everyone else, with a documented break-glass account.',
                        status: 'DONE',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_7',
                        due: '2026-06-05',
                        created: '2026-04-13 10:15',
                        updated: '2026-06-04 16:35',
                    },
                    {
                        id: 'task_sentinel_03',
                        title: 'Vulnerability gating for container images in CI',
                        description: 'Fail the build on new critical findings; warn on high with a dated waiver that expires by itself.',
                        status: 'IN_PROGRESS',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_13',
                        due: '2026-09-04',
                        created: '2026-07-02 11:45',
                        updated: '2026-08-13 14:50',
                    },
                    {
                        id: 'task_sentinel_04',
                        title: 'Session fixation on the password reset flow',
                        description:
                            'The session id survives a password reset, so a stolen session stays valid afterwards. Regenerate on reset and invalidate every other session.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'HIGH',
                        assignee: 'user_2',
                        due: '2026-08-18',
                        created: '2026-08-05 08:20',
                        updated: '2026-08-14 10:05',
                        comments: [
                            comment(
                                'cmt_sentinel_04_1',
                                'user_7',
                                'This is finding 3 from the pen test and the one the auditor will look for first. Treating it as the highest priority item in the project.',
                                '2026-08-06 09:15'
                            ),
                        ],
                    },
                    {
                        id: 'task_sentinel_05',
                        title: 'Least-privilege review of IAM roles',
                        description: 'Nine roles carry wildcard actions. Replace each with the permissions actually exercised in the last ninety days.',
                        status: 'TODO',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_4',
                        due: '2026-09-24',
                        created: '2026-07-27 15:20',
                        updated: '2026-08-10 11:30',
                    },
                    {
                        id: 'task_sentinel_06',
                        title: 'Audit log retention policy',
                        description: 'Thirteen months hot, seven years cold, with the deletion path written down and tested.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_7',
                        due: '2026-10-15',
                        created: '2026-08-07 13:35',
                        updated: '2026-08-07 13:35',
                    },
                    {
                        id: 'task_sentinel_07',
                        title: 'Third-party dependency licence sweep',
                        description: 'Flag copyleft licences in anything we distribute and record an approved-licence list for future additions.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_8',
                        due: '2026-11-06',
                        created: '2026-08-11 10:50',
                        updated: '2026-08-11 10:50',
                    },
                ],
            },
            {
                id: 'proj_ledger',
                name: 'Ledger Data Warehouse',
                description:
                    'Consolidate product, billing, and support data into one governed warehouse with dbt models and tested contracts.',
                priority: 'MEDIUM',
                status: 'ACTIVE',
                start: '2025-12-01',
                end: '2026-09-30',
                lead: 'user_11',
                progress: 66,
                created: '2025-11-24 11:00',
                updated: '2026-08-14 17:15',
                members: ['user_2', 'user_4', 'user_6', 'user_11', 'user_13'],
                tasks: [
                    {
                        id: 'task_ledger_01',
                        title: 'dbt models for subscription revenue',
                        description: 'Monthly recurring revenue, expansion, and churn as tested models instead of a spreadsheet someone maintains by hand.',
                        status: 'IN_PROGRESS',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_11',
                        due: '2026-08-26',
                        created: '2026-06-16 09:40',
                        updated: '2026-08-14 17:15',
                    },
                    {
                        id: 'task_ledger_02',
                        title: 'Backfill three years of support tickets',
                        description: 'Historical load from the old helpdesk, deduplicated on the external id and reconciled against monthly totals.',
                        status: 'DONE',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_6',
                        due: '2026-07-17',
                        created: '2026-05-26 13:25',
                        updated: '2026-07-16 15:10',
                    },
                    {
                        id: 'task_ledger_03',
                        title: 'PII masking policies',
                        description: 'Analysts see hashed identifiers by default; the raw columns need an explicit grant and leave an audit trail.',
                        status: 'IN_PROGRESS',
                        type: 'TASK',
                        priority: 'HIGH',
                        assignee: 'user_13',
                        due: '2026-09-02',
                        created: '2026-07-06 10:55',
                        updated: '2026-08-12 16:40',
                    },
                    {
                        id: 'task_ledger_04',
                        title: 'Nightly load times out at month end',
                        description: 'The invoice model does a full refresh and blows past the window on the busiest night of the month. Make it incremental.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'HIGH',
                        assignee: 'user_2',
                        due: '2026-08-20',
                        created: '2026-08-02 07:35',
                        updated: '2026-08-13 08:25',
                    },
                    {
                        id: 'task_ledger_05',
                        title: 'Data quality tests in CI',
                        description: 'Uniqueness, not-null, and referential tests run on every pull request against a sampled clone.',
                        status: 'TODO',
                        type: 'IMPROVEMENT',
                        priority: 'MEDIUM',
                        assignee: 'user_11',
                        due: '2026-09-15',
                        created: '2026-08-03 14:15',
                        updated: '2026-08-09 11:05',
                    },
                    {
                        id: 'task_ledger_06',
                        title: 'Retire the old Redshift cluster',
                        description: 'Two dashboards still point at it. Repoint them, then take a final snapshot and shut it down.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_4',
                        due: '2026-09-29',
                        created: '2026-08-10 15:45',
                        updated: '2026-08-10 15:45',
                    },
                ],
            },
            {
                id: 'proj_beacon',
                name: 'Beacon Observability Rollout',
                description:
                    'Standardise tracing, metrics, and structured logs on OpenTelemetry. Paused while the migration work takes priority.',
                priority: 'LOW',
                status: 'ON_HOLD',
                start: '2026-05-18',
                end: '2027-02-26',
                lead: 'user_13',
                progress: 20,
                created: '2026-05-11 10:30',
                updated: '2026-08-04 09:50',
                members: ['user_7', 'user_8', 'user_11', 'user_13'],
                tasks: [
                    {
                        id: 'task_beacon_01',
                        title: 'OpenTelemetry SDK in the Go services',
                        description: 'Instrument the six Go services behind a shared bootstrap package so nobody wires exporters by hand.',
                        status: 'IN_PROGRESS',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_13',
                        due: '2026-09-10',
                        created: '2026-05-26 11:20',
                        updated: '2026-08-04 09:50',
                    },
                    {
                        id: 'task_beacon_02',
                        title: 'Sampling strategy for high-volume endpoints',
                        description: 'Tail-based sampling that always keeps errors and slow requests, and thins the rest to one percent.',
                        status: 'TODO',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_7',
                        due: '2026-10-01',
                        created: '2026-06-15 14:05',
                        updated: '2026-07-28 10:15',
                    },
                    {
                        id: 'task_beacon_03',
                        title: 'Trace ids missing from gateway logs',
                        description: 'The gateway logs before the trace context is extracted, so its lines cannot be correlated with the rest of a request.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'MEDIUM',
                        assignee: 'user_8',
                        due: '2026-09-17',
                        created: '2026-07-09 09:10',
                        updated: '2026-07-30 13:20',
                    },
                    {
                        id: 'task_beacon_04',
                        title: 'Cost review of the log pipeline',
                        description: 'Ingest doubled in six months. Found two debug loggers left on in production accounting for most of it.',
                        status: 'DONE',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_11',
                        due: '2026-07-24',
                        created: '2026-06-29 15:35',
                        updated: '2026-07-23 16:45',
                    },
                    {
                        id: 'task_beacon_05',
                        title: 'On-call dashboard templates',
                        description: 'One dashboard per service generated from a template, so a responder sees the same four panels everywhere.',
                        status: 'TODO',
                        type: 'IMPROVEMENT',
                        priority: 'LOW',
                        assignee: 'user_7',
                        due: '2026-11-19',
                        created: '2026-07-20 11:40',
                        updated: '2026-07-20 11:40',
                    },
                ],
            },
        ],
    },
    {
        id: 'org_3',
        name: 'Client Delivery',
        slug: 'client-delivery',
        description: 'Client engagements run to a fixed scope and a launch date, staffed from the wider team.',
        label: 'CD',
        from: '#F97316',
        to: '#BE123C',
        ownerId: 'user_10',
        created: '2025-06-02 08:45',
        updated: '2026-08-15 16:30',
        members: [
            ['user_10', 'ADMIN'],
            ['user_12', 'ADMIN'],
            ['user_1', 'MEMBER'],
            ['user_5', 'MEMBER'],
            ['user_8', 'MEMBER'],
            ['user_9', 'MEMBER'],
            ['user_14', 'MEMBER'],
        ],
        projects: [
            {
                id: 'proj_harbor',
                name: 'Harbor Retail Storefront',
                description:
                    'Headless commerce storefront for Harbor Goods, covering checkout, search, and the loyalty programme. Launches ahead of peak season.',
                priority: 'HIGH',
                status: 'ACTIVE',
                start: '2026-01-26',
                end: '2026-09-25',
                lead: 'user_10',
                progress: 81,
                created: '2026-01-19 09:15',
                updated: '2026-08-15 16:30',
                members: ['user_1', 'user_5', 'user_9', 'user_10', 'user_14'],
                tasks: [
                    {
                        id: 'task_harbor_01',
                        title: 'One-page checkout redesign',
                        description: 'Collapsed the four-step checkout into one page with inline validation. Cart abandonment fell nine points in the A/B test.',
                        status: 'DONE',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_1',
                        due: '2026-06-12',
                        created: '2026-03-16 10:25',
                        updated: '2026-06-11 17:40',
                    },
                    {
                        id: 'task_harbor_02',
                        title: 'Loyalty points ledger',
                        description: 'Append-only ledger for earning, spending, and expiring points, with a reconciliation report for finance.',
                        status: 'IN_PROGRESS',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_14',
                        due: '2026-08-27',
                        created: '2026-06-22 11:10',
                        updated: '2026-08-15 16:30',
                        comments: [
                            comment(
                                'cmt_harbor_02_1',
                                'user_10',
                                'Harbor confirmed points expire twenty-four months after the last earning event, not after each individual one. Worth re-reading the spec.',
                                '2026-08-13 10:20'
                            ),
                            comment(
                                'cmt_harbor_02_2',
                                'user_14',
                                'Caught it — the expiry job was per-event. Rewritten against the last earning date and backfilled on staging.',
                                '2026-08-15 16:28'
                            ),
                        ],
                    },
                    {
                        id: 'task_harbor_03',
                        title: 'Search relevance for long-tail queries',
                        description: 'Misspellings and multi-word product names return nothing. Add fuzzy matching and synonyms from the search logs.',
                        status: 'IN_PROGRESS',
                        type: 'IMPROVEMENT',
                        priority: 'MEDIUM',
                        assignee: 'user_9',
                        due: '2026-09-03',
                        created: '2026-07-07 14:35',
                        updated: '2026-08-12 12:05',
                    },
                    {
                        id: 'task_harbor_04',
                        title: 'Tax rounding off by a cent on multi-item orders',
                        description: 'Tax is rounded per line and then summed, which disagrees with the invoice total on roughly one order in forty.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'HIGH',
                        assignee: 'user_14',
                        due: '2026-08-19',
                        created: '2026-08-09 08:15',
                        updated: '2026-08-14 15:35',
                        comments: [
                            comment(
                                'cmt_harbor_04_1',
                                'user_5',
                                'Finance wants the order-level total to be authoritative. Round once at the order level and distribute the remainder across lines.',
                                '2026-08-11 09:50'
                            ),
                        ],
                    },
                    {
                        id: 'task_harbor_05',
                        title: 'Lighthouse score above 90 on category pages',
                        description: 'Largest contentful paint sits at 3.4 seconds on mobile. Preload the hero image and defer the review widget.',
                        status: 'TODO',
                        type: 'IMPROVEMENT',
                        priority: 'MEDIUM',
                        assignee: 'user_5',
                        due: '2026-09-11',
                        created: '2026-07-29 13:50',
                        updated: '2026-08-10 09:25',
                    },
                    {
                        id: 'task_harbor_06',
                        title: 'Peak season load test',
                        description: 'Model last year’s peak at three times the volume and hold it for an hour. Record where it first bends.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'HIGH',
                        assignee: 'user_10',
                        due: '2026-09-22',
                        created: '2026-08-04 10:05',
                        updated: '2026-08-13 11:15',
                    },
                    {
                        id: 'task_harbor_07',
                        title: 'Content freeze and launch runbook',
                        description: 'Freeze date, the go/no-go checklist, the rollback trigger, and who is awake on launch night.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'MEDIUM',
                        assignee: 'user_10',
                        due: '2026-09-24',
                        created: '2026-08-12 16:45',
                        updated: '2026-08-12 16:45',
                    },
                ],
            },
            {
                id: 'proj_meridian',
                name: 'Meridian Bank Onboarding Portal',
                description:
                    'Digital account opening for Meridian Bank: identity checks, document upload, and an audit trail that satisfies the regulator.',
                priority: 'MEDIUM',
                status: 'PLANNING',
                start: '2026-07-20',
                end: '2027-05-28',
                lead: 'user_8',
                progress: 15,
                created: '2026-07-13 10:40',
                updated: '2026-08-14 14:20',
                members: ['user_1', 'user_8', 'user_10', 'user_12', 'user_14'],
                tasks: [
                    {
                        id: 'task_meridian_01',
                        title: 'Map the regulatory KYC requirements',
                        description: 'Turn the compliance pack into a checklist of evidence per applicant type, with the retention rule for each item.',
                        status: 'IN_PROGRESS',
                        type: 'TASK',
                        priority: 'HIGH',
                        assignee: 'user_8',
                        due: '2026-08-28',
                        created: '2026-07-21 09:35',
                        updated: '2026-08-14 14:20',
                    },
                    {
                        id: 'task_meridian_02',
                        title: 'Identity verification vendor evaluation',
                        description: 'Three vendors, scored on coverage in the bank’s markets, false-reject rate, and how fast a manual review clears.',
                        status: 'IN_PROGRESS',
                        type: 'OTHER',
                        priority: 'HIGH',
                        assignee: 'user_10',
                        due: '2026-09-07',
                        created: '2026-07-24 13:15',
                        updated: '2026-08-13 15:55',
                    },
                    {
                        id: 'task_meridian_03',
                        title: 'Wireframes for the application wizard',
                        description: 'Six steps with save-and-resume, a visible progress indicator, and a plain-language reason for every document requested.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_12',
                        due: '2026-09-18',
                        created: '2026-08-03 11:25',
                        updated: '2026-08-11 10:40',
                    },
                    {
                        id: 'task_meridian_04',
                        title: 'Document upload with virus scanning',
                        description: 'Scan on upload, quarantine on detection, and encrypt at rest with a customer-managed key.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_14',
                        due: '2026-10-06',
                        created: '2026-08-06 15:10',
                        updated: '2026-08-06 15:10',
                    },
                    {
                        id: 'task_meridian_05',
                        title: 'Accessibility conformance plan (WCAG 2.2 AA)',
                        description: 'The contract names AA explicitly. Agree the audit cadence and who signs off before each release.',
                        status: 'TODO',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_1',
                        due: '2026-10-20',
                        created: '2026-08-10 09:45',
                        updated: '2026-08-10 09:45',
                    },
                    {
                        id: 'task_meridian_06',
                        title: 'Security architecture sign-off',
                        description: 'Data flow diagram, threat model, and the bank’s security review board booked for early November.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'HIGH',
                        assignee: 'user_8',
                        due: '2026-11-13',
                        created: '2026-08-12 14:00',
                        updated: '2026-08-12 14:00',
                    },
                ],
            },
            {
                id: 'proj_summit',
                name: 'Summit Health Patient Portal',
                description:
                    'Appointment booking, secure messaging, and results delivery across forty Summit Health clinics.',
                priority: 'MEDIUM',
                status: 'ACTIVE',
                start: '2026-03-16',
                end: '2026-12-18',
                lead: 'user_12',
                progress: 44,
                created: '2026-03-09 11:30',
                updated: '2026-08-14 13:25',
                members: ['user_5', 'user_9', 'user_10', 'user_12', 'user_14'],
                tasks: [
                    {
                        id: 'task_summit_01',
                        title: 'Appointment rescheduling flow',
                        description: 'Move or cancel an appointment inside the clinic’s notice window, with the freed slot released immediately.',
                        status: 'IN_PROGRESS',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_9',
                        due: '2026-08-26',
                        created: '2026-06-25 10:15',
                        updated: '2026-08-14 13:25',
                    },
                    {
                        id: 'task_summit_02',
                        title: 'Secure messaging with clinicians',
                        description: 'Threaded messages with attachments, a clinic-side triage queue, and a stated response-time expectation.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'HIGH',
                        assignee: 'user_14',
                        due: '2026-09-30',
                        created: '2026-07-16 14:20',
                        updated: '2026-08-11 11:50',
                    },
                    {
                        id: 'task_summit_03',
                        title: 'Lab results render blank on older Android browsers',
                        description: 'The results table uses a grid feature unsupported below Chrome 108, and about six percent of patients are on older builds.',
                        status: 'TODO',
                        type: 'BUG',
                        priority: 'HIGH',
                        assignee: 'user_5',
                        due: '2026-08-21',
                        created: '2026-08-07 08:35',
                        updated: '2026-08-13 16:10',
                        comments: [
                            comment(
                                'cmt_summit_03_1',
                                'user_12',
                                'A blank results page is the worst possible failure here — patients assume there is nothing to see. Needs a fallback layout, not a browser warning.',
                                '2026-08-08 09:25'
                            ),
                            comment(
                                'cmt_summit_03_2',
                                'user_5',
                                'Agreed. Falling back to a stacked list below the breakpoint, which also reads better on small screens.',
                                '2026-08-13 16:05'
                            ),
                        ],
                    },
                    {
                        id: 'task_summit_04',
                        title: 'Consent capture and audit log',
                        description: 'Record what was consented to, when, and under which version of the notice — immutable and exportable.',
                        status: 'DONE',
                        type: 'FEATURE',
                        priority: 'MEDIUM',
                        assignee: 'user_12',
                        due: '2026-07-08',
                        created: '2026-05-18 09:50',
                        updated: '2026-07-07 15:30',
                    },
                    {
                        id: 'task_summit_05',
                        title: 'Spanish and Portuguese translations',
                        description: 'Full portal translation plus clinically reviewed wording for anything describing a result.',
                        status: 'TODO',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_10',
                        due: '2026-10-14',
                        created: '2026-08-05 13:05',
                        updated: '2026-08-09 10:35',
                    },
                    {
                        id: 'task_summit_06',
                        title: 'Reduce time to first byte on the results page',
                        description: 'The page waits on three sequential upstream calls. Fan them out and cache the clinic metadata.',
                        status: 'TODO',
                        type: 'IMPROVEMENT',
                        priority: 'LOW',
                        assignee: 'user_5',
                        due: '2026-11-04',
                        created: '2026-08-08 15:40',
                        updated: '2026-08-08 15:40',
                    },
                    {
                        id: 'task_summit_07',
                        title: 'Clinic staff training materials',
                        description: 'A short video and a one-page reference per role, written for staff who will use this twice a day.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_12',
                        due: '2026-12-09',
                        created: '2026-08-11 12:30',
                        updated: '2026-08-11 12:30',
                    },
                ],
            },
            {
                id: 'proj_cascade',
                name: 'Cascade Legacy Data Migration',
                description:
                    'Lift ten years of case records off the retired Cascade platform. Cancelled after the client deferred phase two indefinitely.',
                priority: 'LOW',
                status: 'CANCELLED',
                start: '2025-09-08',
                end: '2026-04-24',
                lead: 'user_10',
                progress: 30,
                created: '2025-09-01 10:00',
                updated: '2026-04-24 16:00',
                members: ['user_8', 'user_10', 'user_14'],
                tasks: [
                    {
                        id: 'task_cascade_01',
                        title: 'Extract and profile the source schema',
                        description: 'Two hundred and eleven tables, of which sixty-three carry live data. Documented the ones that matter.',
                        status: 'DONE',
                        type: 'TASK',
                        priority: 'MEDIUM',
                        assignee: 'user_8',
                        due: '2025-11-21',
                        created: '2025-09-15 09:20',
                        updated: '2025-11-20 16:15',
                    },
                    {
                        id: 'task_cascade_02',
                        title: 'Field mapping sign-off with the client',
                        description: 'Agreed the target model and, more usefully, the fourteen legacy fields nobody wanted to carry across.',
                        status: 'DONE',
                        type: 'OTHER',
                        priority: 'MEDIUM',
                        assignee: 'user_10',
                        due: '2026-01-16',
                        created: '2025-12-01 11:35',
                        updated: '2026-01-15 14:45',
                    },
                    {
                        id: 'task_cascade_03',
                        title: 'Attachment migration proof of concept',
                        description: 'Stopped at forty thousand of roughly two million files when the engagement was paused.',
                        status: 'TODO',
                        type: 'FEATURE',
                        priority: 'LOW',
                        assignee: 'user_14',
                        due: '2026-03-13',
                        created: '2026-02-02 10:25',
                        updated: '2026-03-27 09:40',
                    },
                    {
                        id: 'task_cascade_04',
                        title: 'Archive the extracts and close the engagement',
                        description: 'Encrypt the extracts, hand the client its copy, and set a deletion date twelve months out.',
                        status: 'TODO',
                        type: 'OTHER',
                        priority: 'LOW',
                        assignee: 'user_10',
                        due: '2026-04-24',
                        created: '2026-04-06 13:50',
                        updated: '2026-04-24 16:00',
                    },
                ],
            },
        ],
    },
]

export const dummyWorkspaces: Workspace[] = WORKSPACE_SEEDS.map(buildWorkspace)
