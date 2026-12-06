import { useEffect, useMemo, useState } from 'react';
import {
  AccentPreset,
  AiChatMessage,
  AppNotification,
  AssignmentItem,
  ExamCountdown,
  ExpenseItem,
  HabitState,
  HomeTask,
  PlannerTask,
  PomodoroMode,
  PriorityLevel,
  SubjectItem,
  TabId,
  UserProfile,
} from './types';
import {
  INITIAL_AI_MESSAGES,
  INITIAL_ASSIGNMENTS,
  INITIAL_CLASSES,
  INITIAL_EXAM,
  INITIAL_EXPENSES,
  INITIAL_HABITS,
  INITIAL_HOME_TASKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLANNER_DATE,
  INITIAL_PLANNER_TASKS,
  INITIAL_PLAYLISTS,
  INITIAL_PROFILE,
  INITIAL_SUBJECTS,
} from './data/initialData';
import { studyAudio } from './lib/audioEngine';
import { BottomNav } from './components/BottomNav';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { HomeScreen } from './screens/HomeScreen';
import { StudyScreen } from './screens/StudyScreen';
import { MusicScreen } from './screens/MusicScreen';
import { PlannerScreen } from './screens/PlannerScreen';
import { AiAssistantScreen } from './screens/AiAssistantScreen';
import { ProfileScreen } from './screens/ProfileScreen';

const STORAGE_KEY = 'studyverse_state_v1';

const POMODORO_DURATIONS: Record<PomodoroMode, number> = {
  deep: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

interface PersistedState {
  darkMode: boolean;
  accent: AccentPreset;
  profile: UserProfile;
  studyHoursCompleted: number;
  studyHoursGoal: number;
  homeTasks: HomeTask[];
  exam: ExamCountdown;
  subjects: SubjectItem[];
  assignments: AssignmentItem[];
  plannerTasks: PlannerTask[];
  habits: HabitState;
  expenses: ExpenseItem[];
  aiMessages: AiChatMessage[];
  notifications: AppNotification[];
}

function loadState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

export default function App() {
  const initial = useMemo(() => loadState(), []);

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Theme & Accent
  const [darkMode, setDarkMode] = useState<boolean>(initial?.darkMode ?? true);
  const [accent, setAccent] = useState<AccentPreset>(initial?.accent ?? 'indigo');

  // Core Data
  const [profile, setProfile] = useState<UserProfile>(initial?.profile ?? INITIAL_PROFILE);
  const [studyHoursCompleted, setStudyHoursCompleted] = useState<number>(
    initial?.studyHoursCompleted ?? 4.5
  );
  const [studyHoursGoal, setStudyHoursGoal] = useState<number>(initial?.studyHoursGoal ?? 6);
  const [homeTasks, setHomeTasks] = useState<HomeTask[]>(
    initial?.homeTasks ?? INITIAL_HOME_TASKS
  );
  const [exam, setExam] = useState<ExamCountdown>(initial?.exam ?? INITIAL_EXAM);
  const [subjects, setSubjects] = useState<SubjectItem[]>(
    initial?.subjects ?? INITIAL_SUBJECTS
  );
  const [assignments, setAssignments] = useState<AssignmentItem[]>(
    initial?.assignments ?? INITIAL_ASSIGNMENTS
  );
  const [selectedDate, setSelectedDate] = useState<string>(INITIAL_PLANNER_DATE);
  const [plannerTasks, setPlannerTasks] = useState<PlannerTask[]>(
    initial?.plannerTasks ?? INITIAL_PLANNER_TASKS
  );
  const [habits, setHabits] = useState<HabitState>(initial?.habits ?? INITIAL_HABITS);
  const [expenses, setExpenses] = useState<ExpenseItem[]>(
    initial?.expenses ?? INITIAL_EXPENSES
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    initial?.notifications ?? INITIAL_NOTIFICATIONS
  );

  // Pomodoro State (kept in root so timer continues across tab switches)
  const [pomodoroMode, setPomodoroMode] = useState<PomodoroMode>('deep');
  const [secondsLeft, setSecondsLeft] = useState<number>(POMODORO_DURATIONS.deep);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [sessionIndex, setSessionIndex] = useState<number>(1);

  // Global Audio Player State
  const playlists = INITIAL_PLAYLISTS;
  const [currentPlaylistId, setCurrentPlaylistId] = useState<string>(playlists[0].id);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [progressSeconds, setProgressSeconds] = useState<number>(72); // matches ~1/3 bar from Stitch
  const [volume, setVolume] = useState<number>(0.75);
  const [shuffle, setShuffle] = useState<boolean>(false);
  const [repeat, setRepeat] = useState<boolean>(false);

  // AI Assistant State
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>(
    initial?.aiMessages ?? INITIAL_AI_MESSAGES
  );
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [responseStyle, setResponseStyle] = useState<'concise' | 'balanced' | 'socratic'>(
    'balanced'
  );

  const currentPlaylist =
    playlists.find((p) => p.id === currentPlaylistId) ?? playlists[0];

  // Sync theme & accent attributes on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-accent', accent);
  }, [darkMode, accent]);

  // Persist user data
  useEffect(() => {
    try {
      const payload: PersistedState = {
        darkMode,
        accent,
        profile,
        studyHoursCompleted,
        studyHoursGoal,
        homeTasks,
        exam,
        subjects,
        assignments,
        plannerTasks,
        habits,
        expenses,
        aiMessages,
        notifications,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    darkMode,
    accent,
    profile,
    studyHoursCompleted,
    studyHoursGoal,
    homeTasks,
    exam,
    subjects,
    assignments,
    plannerTasks,
    habits,
    expenses,
    aiMessages,
    notifications,
  ]);

  // Pomodoro tick interval
  useEffect(() => {
    if (!isTimerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          studyAudio.playChime();
          setIsTimerRunning(false);
          if (pomodoroMode === 'deep') {
            setStudyHoursCompleted((h) => Math.round((h + 25 / 60) * 10) / 10);
            const nextSession = sessionIndex >= 4 ? 1 : sessionIndex + 1;
            setSessionIndex(nextSession);
            const nextMode: PomodoroMode = sessionIndex >= 4 ? 'long' : 'short';
            setPomodoroMode(nextMode);
            return POMODORO_DURATIONS[nextMode];
          }
          setPomodoroMode('deep');
          return POMODORO_DURATIONS.deep;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning, pomodoroMode, sessionIndex]);

  // Sync Web Audio Engine
  useEffect(() => {
    if (isMusicPlaying) {
      studyAudio.start(currentPlaylist.soundscape, volume);
    } else {
      studyAudio.stop();
    }
  }, [isMusicPlaying, currentPlaylist.soundscape, volume]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      studyAudio.stop();
    };
  }, []);

  // Music progress bar tick
  useEffect(() => {
    if (!isMusicPlaying) return;
    const id = window.setInterval(() => {
      setProgressSeconds((prev) => {
        if (prev + 1 >= currentPlaylist.durationSeconds) {
          if (repeat) return 0;
          const idx = playlists.findIndex((p) => p.id === currentPlaylistId);
          const nextIdx = shuffle
            ? Math.floor(Math.random() * playlists.length)
            : (idx + 1) % playlists.length;
          setCurrentPlaylistId(playlists[nextIdx].id);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isMusicPlaying, currentPlaylist.durationSeconds, currentPlaylistId, playlists, repeat, shuffle]);

  // Scroll to top when changing tabs
  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Pomodoro handlers
  const handleSelectPomodoroMode = (mode: PomodoroMode) => {
    setIsTimerRunning(false);
    setPomodoroMode(mode);
    setSecondsLeft(POMODORO_DURATIONS[mode]);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setSecondsLeft(POMODORO_DURATIONS[pomodoroMode]);
  };

  const handleSkipSession = () => {
    setIsTimerRunning(false);
    if (pomodoroMode === 'deep') {
      const nextMode: PomodoroMode = sessionIndex >= 4 ? 'long' : 'short';
      setPomodoroMode(nextMode);
      setSecondsLeft(POMODORO_DURATIONS[nextMode]);
      setSessionIndex((s) => (s >= 4 ? 1 : s + 1));
    } else {
      setPomodoroMode('deep');
      setSecondsLeft(POMODORO_DURATIONS.deep);
    }
  };

  // Music handlers
  const handleSelectPlaylist = (id: string, autoPlay = true) => {
    setCurrentPlaylistId(id);
    setProgressSeconds(0);
    if (autoPlay) setIsMusicPlaying(true);
  };

  const handleNextTrack = () => {
    const idx = playlists.findIndex((p) => p.id === currentPlaylistId);
    const nextIdx = shuffle
      ? (idx + 1 + Math.floor(Math.random() * Math.max(1, playlists.length - 1))) % playlists.length
      : (idx + 1) % playlists.length;
    setCurrentPlaylistId(playlists[nextIdx].id);
    setProgressSeconds(0);
  };

  const handlePrevTrack = () => {
    if (progressSeconds > 5) {
      setProgressSeconds(0);
      return;
    }
    const idx = playlists.findIndex((p) => p.id === currentPlaylistId);
    const prevIdx = (idx - 1 + playlists.length) % playlists.length;
    setCurrentPlaylistId(playlists[prevIdx].id);
    setProgressSeconds(0);
  };

  // AI chat handler (real server-side Gemini API call)
  const handleSendAiMessage = async (
    text: string,
    attachmentName?: string,
    attachmentText?: string
  ) => {
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: `Today, ${nowLabel}`,
      attachmentName,
    };

    const nextHistory = [...aiMessages, userMsg];
    setAiMessages(nextHistory);
    setAiLoading(true);

    const payloadMessages = nextHistory
      .filter((m) => !m.isError)
      .map((m) => ({
        role: m.role,
        text:
          m.id === userMsg.id && attachmentText
            ? `${m.text}\n\n[Attached file: ${attachmentName}]\n${attachmentText}`
            : m.text,
      }));

    const studyContext = [
      `Student: ${profile.name} (${profile.majorYear}, ${profile.university})`,
      `Upcoming Exam: ${exam.title} in ${exam.daysLeft} days (${exam.readiness}% readiness)`,
      `Daily Study Goal: ${studyHoursCompleted.toFixed(1)} / ${studyHoursGoal} hrs`,
      `Open Assignments: ${
        assignments
          .filter((a) => !a.completed)
          .map((a) => `${a.title} (${a.subject}, ${a.dueLabel})`)
          .join('; ') || 'None'
      }`,
    ].join('\n');

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          studyContext,
          responseStyle,
        }),
      });
      const data = (await res.json()) as {
        text?: string;
        elapsedSeconds?: string;
        error?: string;
      };

      if (!res.ok || !data.text) {
        throw new Error(data.error || `Request failed (${res.status}).`);
      }

      const botMsg: AiChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.text,
        timestamp: `Today, ${nowLabel}`,
        elapsedSeconds: data.elapsedSeconds,
        feedback: null,
      };
      setAiMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach AI Study Assistant.';
      setAiMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'model',
          text: `Could not complete request: ${message}`,
          timestamp: `Today, ${nowLabel}`,
          isError: true,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleResetAppData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setDarkMode(true);
    setAccent('indigo');
    setProfile(INITIAL_PROFILE);
    setStudyHoursCompleted(4.5);
    setStudyHoursGoal(6);
    setHomeTasks(INITIAL_HOME_TASKS);
    setExam(INITIAL_EXAM);
    setSubjects(INITIAL_SUBJECTS);
    setAssignments(INITIAL_ASSIGNMENTS);
    setPlannerTasks(INITIAL_PLANNER_TASKS);
    setHabits(INITIAL_HABITS);
    setExpenses(INITIAL_EXPENSES);
    setAiMessages(INITIAL_AI_MESSAGES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedDate(INITIAL_PLANNER_DATE);
    setIsTimerRunning(false);
    setPomodoroMode('deep');
    setSecondsLeft(POMODORO_DURATIONS.deep);
    setIsMusicPlaying(false);
    setActiveTab('home');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-background text-on-background">
      {activeTab === 'home' && (
        <HomeScreen
          profile={profile}
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onNavigate={handleSelectTab}
          studyHoursCompleted={studyHoursCompleted}
          studyHoursGoal={studyHoursGoal}
          onAdjustGoal={setStudyHoursGoal}
          onLogQuickStudy={(delta) =>
            setStudyHoursCompleted((h) => Math.max(0, Math.round((h + delta) * 10) / 10))
          }
          classes={INITIAL_CLASSES}
          tasks={homeTasks}
          onToggleTask={(id) =>
            setHomeTasks((prev) =>
              prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
            )
          }
          onAddTask={(title, subject) =>
            setHomeTasks((prev) => [
              ...prev,
              { id: `ht-${Date.now()}`, title, subject, completed: false },
            ])
          }
          onDeleteTask={(id) => setHomeTasks((prev) => prev.filter((t) => t.id !== id))}
          currentPlaylist={currentPlaylist}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={() => setIsMusicPlaying((p) => !p)}
        />
      )}

      {activeTab === 'study' && (
        <StudyScreen
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onNavigate={handleSelectTab}
          exam={exam}
          onUpdateExam={setExam}
          pomodoroMode={pomodoroMode}
          secondsLeft={secondsLeft}
          totalSeconds={POMODORO_DURATIONS[pomodoroMode]}
          isTimerRunning={isTimerRunning}
          sessionIndex={sessionIndex}
          onToggleTimer={() => setIsTimerRunning((r) => !r)}
          onResetTimer={handleResetTimer}
          onSkipSession={handleSkipSession}
          onSelectMode={handleSelectPomodoroMode}
          subjects={subjects}
          onToggleSubjectModule={(subjectId, moduleId) =>
            setSubjects((prev) =>
              prev.map((s) =>
                s.id === subjectId
                  ? {
                      ...s,
                      modules: s.modules.map((m) =>
                        m.id === moduleId ? { ...m, completed: !m.completed } : m
                      ),
                    }
                  : s
              )
            )
          }
          onAddSubjectModule={(subjectId, title) =>
            setSubjects((prev) =>
              prev.map((s) =>
                s.id === subjectId
                  ? {
                      ...s,
                      modules: [
                        ...s.modules,
                        { id: `mod-${Date.now()}`, title, completed: false },
                      ],
                    }
                  : s
              )
            )
          }
          assignments={assignments}
          onToggleAssignment={(id) =>
            setAssignments((prev) =>
              prev.map((a) => {
                if (a.id !== id) return a;
                const nextDone = !a.completed;
                return {
                  ...a,
                  completed: nextDone,
                  status: nextDone ? 'Done' : 'Pending',
                };
              })
            )
          }
          onAddAssignment={(title, subject, dueLabel) =>
            setAssignments((prev) => [
              {
                id: `asg-${Date.now()}`,
                title,
                subject,
                dueLabel,
                status: 'Pending',
                completed: false,
              },
              ...prev,
            ])
          }
          onDeleteAssignment={(id) =>
            setAssignments((prev) => prev.filter((a) => a.id !== id))
          }
        />
      )}

      {activeTab === 'music' && (
        <MusicScreen
          profile={profile}
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onNavigate={handleSelectTab}
          onTogglePlatformConnection={(platform) =>
            setProfile((prev) =>
              platform === 'spotify'
                ? { ...prev, spotifyConnected: !prev.spotifyConnected }
                : { ...prev, appleMusicConnected: !prev.appleMusicConnected }
            )
          }
          playlists={playlists}
          currentPlaylistId={currentPlaylistId}
          isPlaying={isMusicPlaying}
          progressSeconds={progressSeconds}
          volume={volume}
          shuffle={shuffle}
          repeat={repeat}
          onSelectPlaylist={handleSelectPlaylist}
          onTogglePlay={() => setIsMusicPlaying((p) => !p)}
          onNext={handleNextTrack}
          onPrev={handlePrevTrack}
          onSeek={setProgressSeconds}
          onVolumeChange={(v) => {
            setVolume(v);
            studyAudio.setVolume(v);
          }}
          onToggleShuffle={() => setShuffle((s) => !s)}
          onToggleRepeat={() => setRepeat((r) => !r)}
        />
      )}

      {activeTab === 'planner' && (
        <PlannerScreen
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onNavigate={handleSelectTab}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          tasks={plannerTasks}
          onToggleTask={(id) =>
            setPlannerTasks((prev) =>
              prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
            )
          }
          onAddTask={(dateKey, title, category, priority) =>
            setPlannerTasks((prev) => [
              ...prev,
              {
                id: `pt-${Date.now()}`,
                dateKey,
                title,
                category,
                priority,
                completed: false,
              },
            ])
          }
          onDeleteTask={(id) =>
            setPlannerTasks((prev) => prev.filter((t) => t.id !== id))
          }
          onCyclePriority={(id) => {
            const order: PriorityLevel[] = ['Low', 'Medium', 'High Priority'];
            setPlannerTasks((prev) =>
              prev.map((t) => {
                if (t.id !== id) return t;
                const next = order[(order.indexOf(t.priority) + 1) % order.length];
                return { ...t, priority: next };
              })
            );
          }}
          habits={habits}
          onUpdateHabits={setHabits}
          expenses={expenses}
          onAddExpense={(label, category, amount) => {
            const d = new Date().toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });
            setExpenses((prev) => [
              { id: `exp-${Date.now()}`, label, category, amount, date: d },
              ...prev,
            ]);
          }}
          onDeleteExpense={(id) =>
            setExpenses((prev) => prev.filter((e) => e.id !== id))
          }
        />
      )}

      {activeTab === 'ai' && (
        <AiAssistantScreen
          messages={aiMessages}
          isLoading={aiLoading}
          responseStyle={responseStyle}
          onChangeStyle={setResponseStyle}
          onSendMessage={handleSendAiMessage}
          onClearChat={() => setAiMessages(INITIAL_AI_MESSAGES)}
          onFeedback={(id, value) =>
            setAiMessages((prev) =>
              prev.map((m) =>
                m.id === id ? { ...m, feedback: m.feedback === value ? null : value } : m
              )
            )
          }
        />
      )}

      {activeTab === 'profile' && (
        <ProfileScreen
          profile={profile}
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onUpdateProfile={setProfile}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          accent={accent}
          onSelectAccent={setAccent}
          onResetAppData={handleResetAppData}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        timerRunning={isTimerRunning}
        musicPlaying={isMusicPlaying}
      />

      <NotificationsDrawer
        open={notificationsOpen}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onToggleRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
          )
        }
      />
    </div>
  );
}
