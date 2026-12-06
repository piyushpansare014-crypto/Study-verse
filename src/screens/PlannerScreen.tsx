import { FormEvent, useMemo, useState } from 'react';
import {
  ExpenseItem,
  HabitState,
  PlannerTask,
  PriorityLevel,
  TabId,
} from '../types';

interface PlannerScreenProps {
  unreadCount: number;
  onOpenNotifications: () => void;
  onNavigate: (tab: TabId) => void;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  tasks: PlannerTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (dateKey: string, title: string, category: string, priority: PriorityLevel) => void;
  onDeleteTask: (id: string) => void;
  onCyclePriority: (id: string) => void;
  habits: HabitState;
  onUpdateHabits: (habits: HabitState) => void;
  expenses: ExpenseItem[];
  onAddExpense: (label: string, category: string, amount: number) => void;
  onDeleteExpense: (id: string) => void;
}

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getMondayOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

export function PlannerScreen({
  unreadCount,
  onOpenNotifications,
  onNavigate,
  selectedDate,
  onSelectDate,
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onCyclePriority,
  habits,
  onUpdateHabits,
  expenses,
  onAddExpense,
  onDeleteExpense,
}: PlannerScreenProps) {
  const [addingTask, setAddingTask] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Academics');
  const [newPriority, setNewPriority] = useState<PriorityLevel>('Medium');
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null);
  const [expensesOpen, setExpensesOpen] = useState(false);
  const [expLabel, setExpLabel] = useState('');
  const [expCategory, setExpCategory] = useState('Coffee');
  const [expAmount, setExpAmount] = useState('');

  const selectedDateObj = useMemo(() => parseDateKey(selectedDate), [selectedDate]);
  const weekDays = useMemo(() => {
    const monday = getMondayOfWeek(selectedDateObj);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      return {
        key: toDateKey(d),
        letter: DAY_LETTERS[i],
        dayNum: d.getDate(),
      };
    });
  }, [selectedDateObj]);

  const monthYearLabel = selectedDateObj.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const subtitleDateLabel = selectedDateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const tasksForDay = useMemo(
    () => tasks.filter((t) => t.dateKey === selectedDate),
    [tasks, selectedDate]
  );

  const taskDatesSet = useMemo(() => new Set(tasks.map((t) => t.dateKey)), [tasks]);

  const totalWeeklySpent = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const shiftWeek = (deltaDays: number) => {
    const next = new Date(
      selectedDateObj.getFullYear(),
      selectedDateObj.getMonth(),
      selectedDateObj.getDate() + deltaDays
    );
    onSelectDate(toDateKey(next));
  };

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask(selectedDate, newTitle.trim(), newCategory, newPriority);
    setNewTitle('');
    setAddingTask(false);
  };

  const handleAddExpense = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(expAmount);
    if (!expLabel.trim() || !Number.isFinite(num) || num <= 0) return;
    onAddExpense(expLabel.trim(), expCategory, Math.round(num * 100) / 100);
    setExpLabel('');
    setExpAmount('');
  };

  const hydrationPct = Math.min(100, (habits.hydrationGlasses / habits.hydrationGoal) * 100);
  const sleepPct = Math.min(100, (habits.sleepHours / habits.sleepGoal) * 100);

  return (
    <div className="pb-28">
      {/* TopAppBar */}
      <header className="bg-surface/95 backdrop-blur-md w-full sticky top-0 z-40 border-b border-outline-variant/15">
        <div className="max-w-4xl mx-auto flex justify-between items-center px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Open profile"
              className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center overflow-hidden cursor-pointer hover:ring-1 hover:ring-primary transition-all"
            >
              <span className="material-symbols-outlined text-primary">person</span>
            </button>
            <div>
              <h1 className="text-[20px] leading-[28px] font-bold text-primary">Daily Planner</h1>
              <p className="text-[12px] leading-[16px] text-on-surface-variant">
                {subtitleDateLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-variant text-on-surface-variant hover:text-on-surface transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
            )}
          </button>
        </div>
      </header>

      <main className="px-6 py-5 space-y-6 max-w-4xl mx-auto">
        {/* Calendar Strip */}
        <section className="bg-surface-container-low rounded-xl p-4 shadow-lg border border-outline-variant/20">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[14px] text-on-surface font-semibold">{monthYearLabel}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftWeek(-7)}
                aria-label="Previous week"
                className="p-1.5 rounded-lg hover:bg-surface-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={() => shiftWeek(7)}
                aria-label="Next week"
                className="p-1.5 rounded-lg hover:bg-surface-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
            {weekDays.map((day) => {
              const isSelected = day.key === selectedDate;
              const hasTasks = taskDatesSet.has(day.key);
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => onSelectDate(day.key)}
                  className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`}
                >
                  <span className={`text-[10px] ${isSelected ? 'font-bold' : 'font-medium'}`}>
                    {day.letter}
                  </span>
                  <span
                    className={`text-[12px] mt-1 tabular-nums ${
                      isSelected ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {day.dayNum}
                  </span>
                  <span
                    className={`mt-1 w-1 h-1 rounded-full ${
                      hasTasks
                        ? isSelected
                          ? 'bg-on-secondary-container'
                          : 'bg-primary/70'
                        : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Daily To-Do List */}
        <section className="bg-surface-container-low rounded-xl p-6 shadow-lg space-y-4 border border-outline-variant/20">
          <div className="flex justify-between items-center gap-3">
            <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">
              Tasks for Today
            </h2>
            <button
              type="button"
              onClick={() => setAddingTask((v) => !v)}
              className="bg-primary-container text-on-primary-container text-[13px] font-semibold px-4 py-1.5 rounded-lg flex items-center gap-1 hover:opacity-90 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">
                {addingTask ? 'close' : 'add'}
              </span>
              <span>{addingTask ? 'Cancel' : 'Add Task'}</span>
            </button>
          </div>

          {addingTask && (
            <form
              onSubmit={handleAddTask}
              className="p-4 rounded-xl bg-surface-container border border-outline-variant/30 grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Task description..."
                autoFocus
                className="sm:col-span-3 bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="Academics">Academics</option>
                <option value="Study">Study</option>
                <option value="Personal">Personal</option>
                <option value="Lab">Lab</option>
              </select>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                className="bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="High Priority">High Priority</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Save Task
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {tasksForDay.map((task) => {
              const catClass =
                task.category === 'Study'
                  ? 'bg-tertiary-container/30 text-tertiary'
                  : 'bg-primary-container/20 text-primary';
              const prioClass =
                task.priority === 'High Priority'
                  ? 'bg-error/20 text-error font-bold'
                  : task.priority === 'Medium'
                    ? 'bg-secondary-container/30 text-secondary'
                    : 'bg-surface-variant text-on-surface-variant';

              return (
                <div
                  key={task.id}
                  className="relative flex items-center justify-between gap-3 p-4 bg-surface-container rounded-lg border border-outline-variant/30 hover:border-primary-container transition-all"
                >
                  <label className="flex items-center gap-4 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="sv-checkbox sv-checkbox-secondary"
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-[14px] leading-[20px] font-medium truncate ${
                          task.completed
                            ? 'text-on-surface line-through opacity-70'
                            : 'text-on-surface'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span className={`${catClass} text-[10px] px-2 py-0.5 rounded-full`}>
                          {task.category}
                        </span>
                        <span className={`${prioClass} text-[10px] px-2 py-0.5 rounded-full`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </label>

                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuTaskId((prev) => (prev === task.id ? null : task.id))
                      }
                      aria-label="Task actions"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">more_vert</span>
                    </button>
                    {openMenuTaskId === task.id && (
                      <div className="absolute right-0 top-9 z-20 w-40 bg-surface-container-high border border-outline-variant/50 rounded-xl shadow-xl py-1 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onCyclePriority(task.id);
                            setOpenMenuTaskId(null);
                          }}
                          className="w-full text-left px-3 py-2 text-on-surface hover:bg-surface-variant flex items-center gap-2 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">flag</span>
                          Change priority
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTask(task.id);
                            setOpenMenuTaskId(null);
                          }}
                          className="w-full text-left px-3 py-2 text-error hover:bg-error-container/25 flex items-center gap-2 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                          Delete task
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {tasksForDay.length === 0 && (
              <div className="p-6 text-center rounded-lg bg-surface-container/60 border border-dashed border-outline-variant/40 text-sm text-on-surface-variant">
                No tasks scheduled for {subtitleDateLabel}.
              </div>
            )}
          </div>
        </section>

        {/* Habit Tracker Widget */}
        <section className="bg-surface-container-low rounded-xl p-6 shadow-lg space-y-4 border border-outline-variant/20">
          <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">Daily Habits</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Hydration */}
            <div className="bg-surface-container p-4 rounded-xl flex flex-col justify-between gap-3 border border-outline-variant/20">
              <div className="flex justify-between items-start">
                <span className="material-symbols-outlined text-tertiary">water_drop</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateHabits({
                        ...habits,
                        hydrationGlasses: Math.max(0, habits.hydrationGlasses - 1),
                      })
                    }
                    aria-label="Remove glass of water"
                    className="w-6 h-6 rounded-md bg-surface-variant text-on-surface text-xs font-bold hover:opacity-80 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-[14px] font-bold text-tertiary tabular-nums min-w-[30px] text-center">
                    {habits.hydrationGlasses}/{habits.hydrationGoal}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateHabits({
                        ...habits,
                        hydrationGlasses: Math.min(16, habits.hydrationGlasses + 1),
                      })
                    }
                    aria-label="Add glass of water"
                    className="w-6 h-6 rounded-md bg-surface-variant text-on-surface text-xs font-bold hover:opacity-80 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <div>
                <p className="text-[14px] font-medium text-on-surface">Hydration</p>
                <p className="text-[12px] text-on-surface-variant">Glasses of water</p>
              </div>
              <div className="w-full bg-surface-variant h-2 rounded-full overflow-hidden">
                <div
                  className="bg-tertiary h-full rounded-full transition-all duration-300"
                  style={{ width: `${hydrationPct}%` }}
                />
              </div>
            </div>

            {/* Sleep */}
            <div className="bg-surface-container p-4 rounded-xl flex flex-col justify-between gap-3 border border-outline-variant/20">
              <div className="flex justify-between items-start">
                <span className="material-symbols-outlined text-secondary">bedtime</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateHabits({
                        ...habits,
                        sleepHours: Math.max(0, Math.round((habits.sleepHours - 0.5) * 10) / 10),
                      })
                    }
                    aria-label="Decrease sleep hours"
                    className="w-6 h-6 rounded-md bg-surface-variant text-on-surface text-xs font-bold hover:opacity-80 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-[14px] font-bold text-secondary tabular-nums whitespace-nowrap">
                    {habits.sleepHours.toFixed(1)} hrs
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateHabits({
                        ...habits,
                        sleepHours: Math.min(14, Math.round((habits.sleepHours + 0.5) * 10) / 10),
                      })
                    }
                    aria-label="Increase sleep hours"
                    className="w-6 h-6 rounded-md bg-surface-variant text-on-surface text-xs font-bold hover:opacity-80 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <div>
                <p className="text-[14px] font-medium text-on-surface">Sleep</p>
                <p className="text-[12px] text-on-surface-variant tabular-nums">
                  Goal: {habits.sleepGoal.toFixed(1)} hrs
                </p>
              </div>
              <div className="w-full bg-surface-variant h-2 rounded-full overflow-hidden">
                <div
                  className="bg-secondary h-full rounded-full transition-all duration-300"
                  style={{ width: `${sleepPct}%` }}
                />
              </div>
            </div>

            {/* Morning Workout */}
            <button
              type="button"
              onClick={() =>
                onUpdateHabits({ ...habits, workoutDone: !habits.workoutDone })
              }
              className="text-left bg-surface-container p-4 rounded-xl flex flex-col justify-between gap-3 border border-outline-variant/20 hover:border-tertiary/50 transition-colors cursor-pointer"
            >
              <div className="flex justify-between items-start w-full">
                <span
                  className={`material-symbols-outlined ${
                    habits.workoutDone ? 'text-tertiary' : 'text-on-surface-variant'
                  }`}
                >
                  fitness_center
                </span>
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    habits.workoutDone
                      ? 'text-tertiary icon-filled'
                      : 'text-outline'
                  }`}
                >
                  {habits.workoutDone ? 'check_circle' : 'radio_button_unchecked'}
                </span>
              </div>
              <div>
                <p className="text-[14px] font-medium text-on-surface">Morning Workout</p>
                <p
                  className={`text-[12px] font-medium ${
                    habits.workoutDone ? 'text-tertiary' : 'text-on-surface-variant'
                  }`}
                >
                  {habits.workoutDone ? 'Completed' : 'Tap to mark done'}
                </p>
              </div>
              <div className="w-full bg-surface-variant h-2 rounded-full overflow-hidden">
                <div
                  className="bg-tertiary h-full rounded-full transition-all duration-300"
                  style={{ width: habits.workoutDone ? '100%' : '0%' }}
                />
              </div>
            </button>
          </div>
        </section>

        {/* Expense Manager Summary */}
        <button
          type="button"
          onClick={() => setExpensesOpen(true)}
          className="w-full text-left bg-surface-container-low rounded-xl p-6 shadow-lg flex items-center justify-between gap-4 border border-outline-variant/20 hover:border-secondary/50 transition-colors cursor-pointer"
        >
          <div className="space-y-1">
            <span className="text-[12px] font-medium text-on-surface-variant uppercase tracking-wider">
              Expense Summary
            </span>
            <p className="text-[20px] leading-[28px] font-semibold text-on-surface tabular-nums">
              ${totalWeeklySpent % 1 === 0 ? totalWeeklySpent : totalWeeklySpent.toFixed(2)} spent this week
            </p>
            <p className="text-[12px] text-on-surface-variant">
              Allocated mostly on books &amp; coffee • Tap to manage
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-secondary-container/30 flex items-center justify-center text-secondary shrink-0">
            <span className="material-symbols-outlined">payments</span>
          </div>
        </button>
      </main>

      {/* Expense Log Modal */}
      {expensesOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setExpensesOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Weekly expense tracker"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-surface-container border border-outline-variant/40 rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-on-surface">Weekly Expenses</h3>
                <p className="text-xs text-on-surface-variant tabular-nums">
                  Total: ${totalWeeklySpent.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpensesOpen(false)}
                aria-label="Close expense tracker"
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/20"
                >
                  <div>
                    <p className="text-sm font-medium text-on-surface">{exp.label}</p>
                    <p className="text-xs text-on-surface-variant">
                      {exp.category} • {exp.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-secondary tabular-nums">
                      ${exp.amount.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      aria-label={`Delete ${exp.label}`}
                      className="text-on-surface-variant hover:text-error p-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={expLabel}
                onChange={(e) => setExpLabel(e.target.value)}
                placeholder="Item name"
                className="sm:col-span-2 bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
              />
              <select
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
                className="bg-surface-container-low border border-outline-variant/40 rounded-lg px-2 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="Coffee">Coffee</option>
                <option value="Books">Books</option>
                <option value="Food">Food</option>
                <option value="Supplies">Supplies</option>
                <option value="Transit">Transit</option>
              </select>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="$0.00"
                className="bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary tabular-nums"
              />
              <button
                type="submit"
                className="sm:col-span-4 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Add Expense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
