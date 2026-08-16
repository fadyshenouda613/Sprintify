import { useMemo, useState } from 'react'
import { startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, getDay } from 'date-fns'
import { CalendarIcon, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { dayKey, formatDate, isSameDate } from '../domain/dates'
import { groupTasksByDay, overdueTasks, upcomingTasks } from '../domain/tasks'
import { priorityTone, taskTypeTone, toneBorder, toneSolid } from '../domain/styles'
import { WEEKDAY_LABELS } from '../domain/constants'
import type { Task } from '../domain/types'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'
import Button from './ui/Button'
import Card from './ui/Card'

interface ProjectCalendarProps {
    tasks: Task[]
}

const ProjectCalendar = ({ tasks }: ProjectCalendarProps) => {
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [currentMonth, setCurrentMonth] = useState(new Date())

    const today = new Date()

    // Indexed once per task-list change. Previously every one of the ~31 day
    // cells re-scanned the whole task array on every render.
    const tasksByDay = useMemo(() => groupTasksByDay(tasks), [tasks])

    /**
     * BUG-09 fixed: the month's days used to be rendered straight into a
     * 7-column grid, so the 1st always landed in the "Sun" column and every date
     * sat under the wrong weekday heading. `getDay` of the first of the month is
     * how many blank cells the grid needs in front.
     */
    const { leadingBlanks, daysInMonth } = useMemo(() => {
        const start = startOfMonth(currentMonth)
        return {
            leadingBlanks: getDay(start),
            daysInMonth: eachDayOfInterval({ start, end: endOfMonth(currentMonth) }),
        }
    }, [currentMonth])

    const getTasksForDate = (date: Date): Task[] => tasksByDay.get(dayKey(date)) ?? []

    const upcoming = upcomingTasks(tasks, today).slice(0, 5)
    const overdue = overdueTasks(tasks, today)
    const selectedDayTasks = getTasksForDate(selectedDate)

    return (
        <div className="grid gap-6 lg:grid-cols-3">
            {/* Calendar View */}
            <div className="space-y-6 lg:col-span-2">
                <Card className="p-4">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="flex items-center gap-2 font-semibold text-fg max-sm:hidden">
                            <CalendarIcon className="size-4" /> Task Calendar
                        </h2>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Previous month"
                                icon={ChevronLeft}
                                onClick={() => setCurrentMonth((prev) => subMonths(prev, 1))}
                            />
                            <span className="min-w-36 text-center text-sm font-medium text-fg">
                                {formatDate(currentMonth, 'MMMM yyyy')}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Next month"
                                icon={ChevronRight}
                                onClick={() => setCurrentMonth((prev) => addMonths(prev, 1))}
                            />
                        </div>
                    </div>

                    <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
                        {WEEKDAY_LABELS.map((day) => (
                            <div key={day} className="py-1">
                                {day}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                        {Array.from({ length: leadingBlanks }, (_, index) => (
                            <div key={`blank-${index}`} aria-hidden />
                        ))}

                        {daysInMonth.map((day) => {
                            const dayTasks = getTasksForDate(day)
                            const isSelected = isSameDate(day, selectedDate)
                            const isToday = isSameDate(day, today)
                            const hasOverdue = dayTasks.some((task) => overdue.includes(task))

                            return (
                                <button
                                    key={dayKey(day)}
                                    type="button"
                                    aria-pressed={isSelected}
                                    aria-label={`${formatDate(day, 'd MMMM yyyy')}, ${dayTasks.length} tasks`}
                                    onClick={() => setSelectedDate(day)}
                                    className={`flex h-14 flex-col items-center justify-center gap-1 rounded-control text-sm transition-colors ${
                                        isSelected
                                            ? 'bg-accent text-accent-fg'
                                            : 'bg-surface-2 text-fg hover:bg-surface-3'
                                    } ${isToday && !isSelected ? 'ring-1 ring-accent ring-inset font-semibold' : ''}`}
                                >
                                    <span>{formatDate(day, 'd')}</span>
                                    {dayTasks.length > 0 && (
                                        <span className="flex items-center gap-0.5">
                                            {dayTasks.slice(0, 3).map((task) => (
                                                <span
                                                    key={task.id}
                                                    className={`size-1.5 rounded-full ${
                                                        isSelected
                                                            ? 'bg-current opacity-80'
                                                            : hasOverdue
                                                              ? 'bg-rose-500'
                                                              : toneSolid[priorityTone[task.priority]]
                                                    }`}
                                                />
                                            ))}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </Card>

                {/* Tasks for Selected Day */}
                <Card className="p-4">
                    <h3 className="mb-3 font-semibold text-fg">
                        Tasks for {formatDate(selectedDate, 'MMM d, yyyy')}
                    </h3>
                    {selectedDayTasks.length === 0 ? (
                        <p className="py-6 text-center text-sm text-fg-subtle">Nothing due on this day.</p>
                    ) : (
                        <div className="space-y-2.5">
                            {selectedDayTasks.map((task) => (
                                <div
                                    key={task.id}
                                    className={`rounded-control border-l-2 bg-surface-2 p-3 ${toneBorder[priorityTone[task.priority]]}`}
                                >
                                    <div className="mb-2 flex items-start justify-between gap-3">
                                        <h4 className="text-sm font-medium text-fg">{task.title}</h4>
                                        <Badge tone={taskTypeTone[task.type]} size="xs">
                                            {task.type}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 text-xs text-fg-subtle">
                                        <span className="capitalize">{task.priority.toLowerCase()} priority</span>
                                        {task.assignee && (
                                            <span className="flex items-center gap-1.5">
                                                <Avatar
                                                    src={task.assignee.image}
                                                    name={task.assignee.name}
                                                    size="size-4"
                                                />
                                                {task.assignee.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
                <Card className="p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
                        <Clock className="size-4" /> Upcoming Tasks
                    </h3>
                    {upcoming.length === 0 ? (
                        <p className="py-4 text-center text-sm text-fg-subtle">No upcoming tasks</p>
                    ) : (
                        <div className="space-y-2">
                            {upcoming.map((task) => (
                                <div key={task.id} className="rounded-control bg-surface-2 p-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="text-sm text-fg">{task.title}</span>
                                        <Badge tone={taskTypeTone[task.type]} size="xs">
                                            {task.type}
                                        </Badge>
                                    </div>
                                    <p className="mt-1 text-xs text-fg-subtle">
                                        {formatDate(task.due_date, 'MMM d')}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                {overdue.length > 0 && (
                    <Card className="border-l-2 border-l-rose-500 p-4">
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-rose-600 dark:text-rose-400">
                            <Clock className="size-4" /> Overdue Tasks ({overdue.length})
                        </h3>
                        <div className="space-y-2">
                            {overdue.slice(0, 5).map((task) => (
                                <div key={task.id} className="rounded-control bg-rose-500/8 p-3">
                                    <div className="flex items-start justify-between gap-2 text-sm text-fg">
                                        <span>{task.title}</span>
                                        <Badge tone="danger" size="xs">
                                            {task.type}
                                        </Badge>
                                    </div>
                                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                        Due {formatDate(task.due_date, 'MMM d')}
                                    </p>
                                </div>
                            ))}
                            {overdue.length > 5 && (
                                <p className="text-center text-xs text-fg-subtle">+{overdue.length - 5} more</p>
                            )}
                        </div>
                    </Card>
                )}
            </div>
        </div>
    )
}

export default ProjectCalendar
