import { FormEvent, useState } from 'react';
import { ClassItem, HomeTask, PlaylistItem, TabId, UserProfile } from '../types';
import { MOTIVATION_QUOTES, STITCH_IMAGES } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

interface HomeScreenProps {
  profile: UserProfile;
  unreadCount: number;
  onOpenNotifications: () => void;
  onNavigate: (tab: TabId) => void;
  studyHoursCompleted: number;
  studyHoursGoal: number;
  onAdjustGoal: (newGoal: number) => void;
  onLogQuickStudy: (deltaHours: number) => void;
  classes: ClassItem[];
  tasks: HomeTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, subject: string) => void;
  onDeleteTask: (id: string) => void;
  currentPlaylist: PlaylistItem;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}

export function HomeScreen({
  profile,
  unreadCount,
  onOpenNotifications,
  onNavigate,
  studyHoursCompleted,
  studyHoursGoal,
  onAdjustGoal,
  onLogQuickStudy,
  classes,
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  currentPlaylist,
  isMusicPlaying,
  onToggleMusic,
}: HomeScreenProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [showAllClasses, setShowAllClasses] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('Math');
  const [editingGoal, setEditingGoal] = useState(false);

  const percent = Math.min(100, Math.round((studyHoursCompleted / Math.max(0.5, studyHoursGoal)) * 100));
  const displayedClasses = showAllClasses ? classes : classes.slice(0, 2);

  const handleTaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddTask(trimmed, newTaskSubject);
    setNewTaskTitle('');
    setAddingTask(false);
  };

  return (
    <div className="pb-28">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-outline-variant/15">
        <div className="max-w-4xl mx-auto flex justify-between items-center px-6 py-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Open profile"
              className="relative w-10 h-10 rounded-full overflow-hidden bg-surface-variant flex items-center justify-center shrink-0 cursor-pointer ring-1 ring-outline-variant/40 hover:ring-primary transition-all"
            >
              <SafeImage
                src={profile.avatarUrl}
                alt={`${profile.name} profile portrait`}
                fallbackIcon="person"
              />
            </button>
            <div className="min-w-0">
              <h1 className="text-[20px] leading-[28px] font-semibold text-primary truncate">
                Good morning, {profile.firstName}
              </h1>
              <p className="text-[12px] leading-[16px] text-on-surface-variant truncate">
                Ready for today&apos;s goals?
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-variant transition-all duration-200 cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="px-6 pt-5 space-y-6 max-w-4xl mx-auto">
        {/* Top Row: Weather/Motivation & Daily Goal (2-col on md+, stacked on mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Weather & Motivation Banner */}
          <section
            onClick={() => setQuoteIdx((prev) => (prev + 1) % MOTIVATION_QUOTES.length)}
            title="Click for next quote"
            className="bg-surface-container rounded-xl p-6 relative overflow-hidden flex flex-col justify-between shadow-lg border border-outline-variant/20 cursor-pointer group transition-colors hover:border-primary/40"
          >
            <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-primary-container/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex justify-between items-start mb-4 gap-2">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-tertiary">wb_sunny</span>
                <span className="text-[14px] leading-[20px] font-medium">22°C • Partly Cloudy</span>
              </div>
              <span className="text-[10px] leading-[14px] font-medium px-2.5 py-1 rounded-full bg-surface-variant text-on-surface-variant whitespace-nowrap">
                Campus vibe
              </span>
            </div>
            <blockquote className="text-[16px] leading-[24px] font-semibold text-on-surface italic">
              &ldquo;{MOTIVATION_QUOTES[quoteIdx]}&rdquo;
            </blockquote>
          </section>

          {/* Daily Study Progress */}
          <section className="bg-surface-container rounded-xl p-6 flex items-center justify-between gap-4 shadow-lg border border-outline-variant/20">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant uppercase tracking-wider">
                  Daily Goal
                </span>
                <button
                  type="button"
                  onClick={() => setEditingGoal((v) => !v)}
                  className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                >
                  {editingGoal ? 'Done' : 'Edit'}
                </button>
              </div>
              <h2 className="text-[24px] leading-[32px] font-semibold text-on-surface tabular-nums">
                {studyHoursCompleted.toFixed(1)} hrs{' '}
                <span className="text-[14px] font-normal text-on-surface-variant">
                  / {studyHoursGoal} hrs
                </span>
              </h2>
              {editingGoal ? (
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onLogQuickStudy(0.5)}
                    className="px-2.5 py-1 rounded-lg bg-primary-container/25 text-primary text-xs font-medium hover:bg-primary-container/35 cursor-pointer"
                  >
                    +30m logged
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustGoal(Math.max(1, studyHoursGoal - 1))}
                    className="w-7 h-7 rounded-lg bg-surface-variant text-on-surface text-xs font-bold hover:opacity-80 cursor-pointer"
                    aria-label="Decrease daily goal"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustGoal(Math.min(14, studyHoursGoal + 1))}
                    className="w-7 h-7 rounded-lg bg-surface-variant text-on-surface text-xs font-bold hover:opacity-80 cursor-pointer"
                    aria-label="Increase daily goal"
                  >
                    +
                  </button>
                </div>
              ) : (
                <p className="text-[12px] leading-[16px] text-tertiary flex items-center gap-1 tabular-nums">
                  <span className="material-symbols-outlined text-[15px]">trending_up</span>
                  <span>{percent}% completed today</span>
                </p>
              )}
            </div>

            {/* Circular Progress Ring */}
            <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-variant"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  className="text-primary-container transition-all duration-300"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${percent}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
              <div className="absolute text-[14px] font-semibold text-on-surface tabular-nums">
                {percent}%
              </div>
            </div>
          </section>
        </div>

        {/* Today's Timetable */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-[20px] leading-[28px] font-semibold text-on-surface">
              Upcoming Classes
            </h3>
            <button
              type="button"
              onClick={() => setShowAllClasses((v) => !v)}
              className="text-[12px] leading-[16px] font-medium text-primary hover:underline cursor-pointer"
            >
              {showAllClasses ? 'Show less' : 'View all'}
            </button>
          </div>
          <div className="space-y-2.5">
            {displayedClasses.map((cls) => {
              const borderClass =
                cls.tone === 'primary'
                  ? 'border-primary'
                  : cls.tone === 'tertiary'
                    ? 'border-tertiary'
                    : 'border-secondary';
              const iconBg =
                cls.tone === 'primary'
                  ? 'bg-primary-container/20 text-primary'
                  : cls.tone === 'tertiary'
                    ? 'bg-tertiary-container/20 text-tertiary'
                    : 'bg-secondary-container/25 text-secondary';
              const timeColor =
                cls.tone === 'primary'
                  ? 'text-primary'
                  : cls.tone === 'tertiary'
                    ? 'text-tertiary'
                    : 'text-secondary';

              return (
                <div
                  key={cls.id}
                  onClick={() => onNavigate('planner')}
                  className={`bg-surface-container-low rounded-xl p-4 flex items-center justify-between gap-3 border-l-4 ${borderClass} hover:bg-surface-container transition-colors cursor-pointer`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}
                    >
                      <span className="material-symbols-outlined">{cls.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[14px] leading-[20px] font-medium text-on-surface truncate">
                        {cls.title}
                      </h4>
                      <p className="text-[12px] leading-[16px] text-on-surface-variant truncate">
                        {cls.location} • {cls.instructor}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-[12px] font-bold tabular-nums ${timeColor}`}>
                      {cls.time}
                    </span>
                    <p className="text-[12px] leading-[16px] text-on-surface-variant">
                      {cls.countdown}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tasks and Reminders */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-[20px] leading-[28px] font-semibold text-on-surface">Due Today</h3>
            <button
              type="button"
              onClick={() => setAddingTask((v) => !v)}
              className="text-[12px] leading-[16px] font-medium text-primary hover:underline cursor-pointer"
            >
              {addingTask ? 'Cancel' : '+ Add Task'}
            </button>
          </div>

          {addingTask && (
            <form
              onSubmit={handleTaskSubmit}
              className="bg-surface-container rounded-xl p-4 border border-outline-variant/30 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Task title (e.g., Finish Physics worksheet)"
                className="flex-1 bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                autoFocus
              />
              <select
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value)}
                className="bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="Math">Math</option>
                <option value="Physics">Physics</option>
                <option value="CS">CS</option>
                <option value="Literature">Literature</option>
                <option value="General">General</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                Save Task
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between gap-3 group hover:bg-surface-container transition-colors"
              >
                <label className="flex items-center gap-4 min-w-0 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                    className="sv-checkbox"
                  />
                  <span
                    className={`text-[14px] leading-[20px] truncate transition-opacity ${
                      task.completed
                        ? 'text-on-surface line-through opacity-65'
                        : 'text-on-surface'
                    }`}
                  >
                    {task.title}
                  </span>
                </label>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] leading-[14px] font-medium px-2 py-1 rounded bg-surface-variant text-on-surface-variant">
                    {task.subject}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-on-surface-variant hover:text-error transition-all p-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="bg-surface-container-low rounded-xl p-6 text-center text-sm text-on-surface-variant">
                No tasks due today. Click &ldquo;+ Add Task&rdquo; to schedule one.
              </div>
            )}
          </div>
        </section>

        {/* Quick Music Player Mini Card */}
        <section className="bg-surface-container rounded-xl p-4 flex items-center justify-between gap-4 shadow-lg border border-outline-variant/20">
          <button
            type="button"
            onClick={() => onNavigate('music')}
            className="flex items-center gap-4 min-w-0 text-left cursor-pointer group flex-1"
          >
            <div className="w-12 h-12 rounded-lg bg-surface-variant overflow-hidden flex items-center justify-center relative shrink-0">
              <SafeImage
                src={currentPlaylist.id === 'pl-1' ? STITCH_IMAGES.homeLofiMini : currentPlaylist.coverUrl}
                alt={currentPlaylist.coverAlt}
                fallbackIcon="music_note"
                fallbackGradient={currentPlaylist.fallbackGradient}
              />
            </div>
            <div className="min-w-0">
              <h4 className="text-[14px] leading-[20px] font-medium text-on-surface group-hover:text-primary transition-colors truncate">
                {currentPlaylist.id === 'pl-1' ? 'Lofi Study Beats' : currentPlaylist.title}
              </h4>
              <p className="text-[12px] leading-[16px] text-on-surface-variant truncate">
                {currentPlaylist.id === 'pl-1'
                  ? 'Chillhop Music • Relax & Focus'
                  : `${currentPlaylist.artist} • ${currentPlaylist.platform}`}
              </p>
            </div>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isMusicPlaying ? 'Pause music' : 'Play music'}
              className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shadow hover:opacity-90 active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined icon-filled">
                {isMusicPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
