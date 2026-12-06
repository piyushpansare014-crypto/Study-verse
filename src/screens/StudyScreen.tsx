import { FormEvent, useMemo, useState } from 'react';
import {
  AssignmentItem,
  ExamCountdown,
  PomodoroMode,
  SubjectItem,
  TabId,
} from '../types';
import { SUBJECT_PROGRESS_OVERRIDE } from '../data/initialData';

interface StudyScreenProps {
  unreadCount: number;
  onOpenNotifications: () => void;
  onNavigate: (tab: TabId) => void;
  exam: ExamCountdown;
  onUpdateExam: (exam: ExamCountdown) => void;
  pomodoroMode: PomodoroMode;
  secondsLeft: number;
  totalSeconds: number;
  isTimerRunning: boolean;
  sessionIndex: number;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSkipSession: () => void;
  onSelectMode: (mode: PomodoroMode) => void;
  subjects: SubjectItem[];
  onToggleSubjectModule: (subjectId: string, moduleId: string) => void;
  onAddSubjectModule: (subjectId: string, title: string) => void;
  assignments: AssignmentItem[];
  onToggleAssignment: (id: string) => void;
  onAddAssignment: (title: string, subject: string, dueLabel: string) => void;
  onDeleteAssignment: (id: string) => void;
}

const MODE_LABELS: Record<PomodoroMode, string> = {
  deep: 'Deep Work',
  short: 'Short Break',
  long: 'Long Break',
};

function formatMMSS(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getSubjectPercent(subject: SubjectItem, touchedIds: Set<string>) {
  if (!touchedIds.has(subject.id) && SUBJECT_PROGRESS_OVERRIDE[subject.id] !== undefined) {
    return SUBJECT_PROGRESS_OVERRIDE[subject.id];
  }
  if (subject.modules.length === 0) return 0;
  const done = subject.modules.filter((m) => m.completed).length;
  return Math.round((done / subject.modules.length) * 100);
}

export function StudyScreen({
  unreadCount,
  onOpenNotifications,
  onNavigate,
  exam,
  onUpdateExam,
  pomodoroMode,
  secondsLeft,
  totalSeconds,
  isTimerRunning,
  sessionIndex,
  onToggleTimer,
  onResetTimer,
  onSkipSession,
  onSelectMode,
  subjects,
  onToggleSubjectModule,
  onAddSubjectModule,
  assignments,
  onToggleAssignment,
  onAddAssignment,
  onDeleteAssignment,
}: StudyScreenProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [touchedSubjects, setTouchedSubjects] = useState<Set<string>>(() => new Set());
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [addingAssignment, setAddingAssignment] = useState(false);
  const [newAsgTitle, setNewAsgTitle] = useState('');
  const [newAsgSubject, setNewAsgSubject] = useState('Computer Science');
  const [newAsgDue, setNewAsgDue] = useState('Due in 3 days');
  const [editingExam, setEditingExam] = useState(false);

  const circumference = 2 * Math.PI * 88; // ~552.92
  const progressRatio = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  // Show a crisp 75% filled ring at idle 25:00 matching Stitch preview, or real progress once started
  const displayOffset =
    !isTimerRunning && secondsLeft === totalSeconds
      ? circumference * 0.25
      : circumference * (1 - progressRatio);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) => s.name.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q)
    );
  }, [subjects, searchQuery]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return assignments;
    return assignments.filter(
      (a) => a.title.toLowerCase().includes(q) || a.subject.toLowerCase().includes(q)
    );
  }, [assignments, searchQuery]);

  const activeSubject = subjects.find((s) => s.id === activeSubjectId) ?? null;

  const handleAssignmentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newAsgTitle.trim()) return;
    onAddAssignment(newAsgTitle.trim(), newAsgSubject, newAsgDue.trim() || 'Upcoming');
    setNewAsgTitle('');
    setAddingAssignment(false);
  };

  const handleModuleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeSubject || !newModuleTitle.trim()) return;
    setTouchedSubjects((prev) => new Set(prev).add(activeSubject.id));
    onAddSubjectModule(activeSubject.id, newModuleTitle.trim());
    setNewModuleTitle('');
  };

  return (
    <div className="pb-28">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-outline-variant/15">
        <div className="max-w-4xl mx-auto flex justify-between items-center px-6 py-4 gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Open profile"
              className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center text-primary overflow-hidden border border-outline-variant cursor-pointer hover:border-primary transition-colors"
            >
              <span className="material-symbols-outlined">person</span>
            </button>
            <h1 className="text-[20px] leading-[28px] font-semibold text-primary">Study Hub</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search subjects and assignments"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                searchOpen
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined">{searchOpen ? 'close' : 'search'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-variant transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
              )}
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="max-w-4xl mx-auto px-6 pb-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter subjects or assignments..."
              autoFocus
              className="w-full bg-surface-container border border-outline-variant/40 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>
        )}
      </header>

      <main className="px-6 pt-5 flex flex-col gap-8 max-w-4xl mx-auto">
        {/* Exam Countdown Widget */}
        <section className="bg-surface-container-low rounded-xl p-6 relative overflow-hidden border border-outline-variant/30 shadow-lg">
          <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-secondary-container/20 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-start mb-2 gap-3">
            <div className="flex items-center gap-2 text-secondary">
              <span className="material-symbols-outlined icon-filled">event</span>
              <span className="text-[14px] font-medium text-secondary">Upcoming Exam</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-error-container text-on-error-container px-2.5 py-1 rounded-full text-[10px] font-semibold tabular-nums">
                {exam.daysLeft} {exam.daysLeft === 1 ? 'day' : 'days'} left
              </span>
              <button
                type="button"
                onClick={() => setEditingExam((v) => !v)}
                aria-label="Edit exam readiness"
                className="text-on-surface-variant hover:text-primary p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {editingExam ? 'check' : 'edit'}
                </span>
              </button>
            </div>
          </div>

          {editingExam ? (
            <div className="space-y-3 mt-2">
              <input
                type="text"
                value={exam.title}
                onChange={(e) => onUpdateExam({ ...exam, title: e.target.value })}
                className="w-full bg-surface-container border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface font-semibold"
              />
              <input
                type="text"
                value={exam.description}
                onChange={(e) => onUpdateExam({ ...exam, description: e.target.value })}
                className="w-full bg-surface-container border border-outline-variant/40 rounded-lg px-3 py-2 text-xs text-on-surface-variant"
              />
              <div className="flex items-center gap-4 text-xs text-on-surface-variant">
                <label className="flex items-center gap-2">
                  Days:
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={exam.daysLeft}
                    onChange={(e) =>
                      onUpdateExam({ ...exam, daysLeft: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-16 bg-surface-container border border-outline-variant/40 rounded px-2 py-1 text-on-surface tabular-nums"
                  />
                </label>
                <label className="flex items-center gap-2 flex-1">
                  Readiness: <span className="text-secondary font-semibold tabular-nums">{exam.readiness}%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={exam.readiness}
                    onChange={(e) => onUpdateExam({ ...exam, readiness: Number(e.target.value) })}
                    className="flex-1 accent-secondary"
                  />
                </label>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-[24px] leading-[32px] font-semibold text-on-surface mb-1">
                {exam.title}
              </h2>
              <p className="text-[12px] leading-[16px] text-on-surface-variant mb-4">
                {exam.description}
              </p>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div
                  className="bg-secondary h-full rounded-full transition-all duration-300"
                  style={{ width: `${exam.readiness}%` }}
                />
              </div>
            </>
          )}
        </section>

        {/* Active Pomodoro Focus Timer Widget */}
        <section className="bg-surface-container rounded-xl p-6 flex flex-col items-center border border-outline-variant/30 shadow-lg relative">
          <div className="w-full flex flex-wrap justify-between items-center gap-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary">timer</span>
              <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">
                Focus Timer
              </h2>
            </div>
            <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant/30">
              {(['deep', 'short', 'long'] as PomodoroMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onSelectMode(mode)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                    pomodoroMode === mode
                      ? 'text-tertiary-fixed-dim bg-tertiary-container/30 font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {MODE_LABELS[mode]}
                </button>
              ))}
            </div>
          </div>

          {/* Timer Circle */}
          <div className="relative w-48 h-48 my-4 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 192 192">
              <circle
                className="text-surface-container-high fill-none"
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="8"
              />
              <circle
                className="text-primary fill-none transition-all duration-300"
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeDasharray={circumference}
                strokeDashoffset={displayOffset}
                strokeLinecap="round"
                strokeWidth="8"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-[32px] leading-[40px] font-semibold text-on-surface tracking-tight tabular-nums">
                {formatMMSS(secondsLeft)}
              </span>
              <span className="text-[12px] text-on-surface-variant tabular-nums">
                Session {sessionIndex}/4
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-2">
            <button
              type="button"
              onClick={onResetTimer}
              aria-label="Reset timer"
              className="w-12 h-12 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center hover:bg-surface-variant active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined">restart_alt</span>
            </button>
            <button
              type="button"
              onClick={onToggleTimer}
              aria-label={isTimerRunning ? 'Pause timer' : 'Start timer'}
              className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined icon-filled text-[28px]">
                {isTimerRunning ? 'pause' : 'play_arrow'}
              </span>
            </button>
            <button
              type="button"
              onClick={onSkipSession}
              aria-label="Skip to next session"
              className="w-12 h-12 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center hover:bg-surface-variant active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined">skip_next</span>
            </button>
          </div>
        </section>

        {/* Subject-wise Organization Cards */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">Subjects</h2>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-primary text-[14px] font-medium hover:underline cursor-pointer"
              >
                Clear filter
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredSubjects.map((sub) => {
              const pct = getSubjectPercent(sub, touchedSubjects);
              const toneMap = {
                primary: {
                  iconBg: 'bg-primary-container/20 text-primary',
                  hover: 'group-hover:text-primary',
                  bar: 'bg-primary',
                  text: 'text-primary',
                },
                secondary: {
                  iconBg: 'bg-secondary-container/20 text-secondary',
                  hover: 'group-hover:text-secondary',
                  bar: 'bg-secondary',
                  text: 'text-secondary',
                },
                tertiary: {
                  iconBg: 'bg-tertiary-container/20 text-tertiary',
                  hover: 'group-hover:text-tertiary',
                  bar: 'bg-tertiary',
                  text: 'text-tertiary',
                },
                error: {
                  iconBg: 'bg-error-container/20 text-error',
                  hover: 'group-hover:text-error',
                  bar: 'bg-error',
                  text: 'text-error',
                },
              }[sub.tone];

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActiveSubjectId(sub.id)}
                  className="text-left bg-surface-container rounded-xl p-6 border border-outline-variant/30 hover:border-primary/50 transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center ${toneMap.iconBg}`}
                      >
                        <span className="material-symbols-outlined">{sub.icon}</span>
                      </div>
                      <span className="text-on-surface-variant text-[10px] font-medium tabular-nums">
                        {sub.modules.length} {sub.modules.length === 1 ? 'module' : 'modules'}
                      </span>
                    </div>
                    <h3
                      className={`text-[20px] leading-[28px] font-semibold text-on-surface mb-1 transition-colors ${toneMap.hover}`}
                    >
                      {sub.name}
                    </h3>
                    <p className="text-[12px] leading-[16px] text-on-surface-variant">
                      {sub.subtitle}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-3 w-full">
                    <div className="flex-1 bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`${toneMap.bar} h-full rounded-full transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className={`text-[11px] font-semibold tabular-nums ${toneMap.text}`}>
                      {pct}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Upcoming Assignments and Homework Tracker */}
        <section className="bg-surface-container rounded-xl p-6 border border-outline-variant/30">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">
              Assignments &amp; Homework
            </h2>
            <button
              type="button"
              onClick={() => setAddingAssignment((v) => !v)}
              className="text-primary text-[14px] font-medium hover:underline cursor-pointer"
            >
              {addingAssignment ? 'Cancel' : 'Add New'}
            </button>
          </div>

          {addingAssignment && (
            <form
              onSubmit={handleAssignmentSubmit}
              className="mb-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                type="text"
                value={newAsgTitle}
                onChange={(e) => setNewAsgTitle(e.target.value)}
                placeholder="Assignment title..."
                autoFocus
                className="sm:col-span-3 bg-surface-container border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
              />
              <select
                value={newAsgSubject}
                onChange={(e) => setNewAsgSubject(e.target.value)}
                className="bg-surface-container border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newAsgDue}
                onChange={(e) => setNewAsgDue(e.target.value)}
                placeholder="Due date label"
                className="bg-surface-container border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Add Assignment
              </button>
            </form>
          )}

          <div className="flex flex-col gap-2.5">
            {filteredAssignments.map((item) => {
              const badgeClass =
                item.status === 'Done'
                  ? 'bg-tertiary-container/20 text-tertiary'
                  : item.status === 'In Progress'
                    ? 'bg-secondary-container/20 text-secondary'
                    : 'bg-primary-container/20 text-primary';

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-4 rounded-lg bg-surface-container-low border border-outline-variant/20 hover:bg-surface-variant/40 transition-all group"
                >
                  <label className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => onToggleAssignment(item.id)}
                      className={`sv-checkbox ${item.completed ? 'sv-checkbox-tertiary' : ''}`}
                    />
                    <div className="min-w-0">
                      <h4
                        className={`text-[15px] leading-[22px] font-medium truncate ${
                          item.completed
                            ? 'line-through text-on-surface-variant'
                            : 'text-on-surface'
                        }`}
                      >
                        {item.title}
                      </h4>
                      <p className="text-[12px] text-on-surface-variant truncate">
                        {item.subject} • {item.completed ? 'Completed' : item.dueLabel}
                      </p>
                    </div>
                  </label>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`${badgeClass} px-3 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap`}
                    >
                      {item.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteAssignment(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-on-surface-variant hover:text-error p-1 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Subject Module Detail Modal */}
      {activeSubject && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveSubjectId(null)}
        >
          <div
            role="dialog"
            aria-label={`${activeSubject.name} modules`}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-surface-container border border-outline-variant/40 rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold text-on-surface">{activeSubject.name}</h3>
                <p className="text-xs text-on-surface-variant mt-0.5">{activeSubject.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubjectId(null)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {activeSubject.modules.map((mod) => (
                <label
                  key={mod.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 cursor-pointer hover:bg-surface-variant/40 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={mod.completed}
                    onChange={() => {
                      setTouchedSubjects((prev) => new Set(prev).add(activeSubject.id));
                      onToggleSubjectModule(activeSubject.id, mod.id);
                    }}
                    className="sv-checkbox"
                  />
                  <span
                    className={`text-sm ${
                      mod.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'
                    }`}
                  >
                    {mod.title}
                  </span>
                </label>
              ))}
            </div>

            <form onSubmit={handleModuleSubmit} className="flex gap-2">
              <input
                type="text"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="Add a study module..."
                className="flex-1 bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
