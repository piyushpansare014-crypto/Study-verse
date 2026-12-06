export type TabId = 'home' | 'study' | 'music' | 'planner' | 'ai' | 'profile';

export type AccentPreset = 'indigo' | 'violet' | 'emerald';

export type PriorityLevel = 'High Priority' | 'Medium' | 'Low';

export type AssignmentStatus = 'Pending' | 'In Progress' | 'Done';

export type MusicPlatform = 'Spotify' | 'Apple Music' | 'YouTube Music' | 'SoundCloud';

export type MusicGenre = 'All Genres' | 'Lofi' | 'Focus' | 'Ambient' | 'Classical' | 'Binaural Beats';

export type SoundscapeType = 'lofi' | 'ambient' | 'binaural' | 'classical' | 'rain';

export type PomodoroMode = 'deep' | 'short' | 'long';

export interface ClassItem {
  id: string;
  title: string;
  location: string;
  instructor: string;
  time: string;
  countdown: string;
  icon: string;
  tone: 'primary' | 'tertiary' | 'secondary';
}

export interface HomeTask {
  id: string;
  title: string;
  subject: string;
  completed: boolean;
}

export interface SubjectModule {
  id: string;
  title: string;
  completed: boolean;
}

export interface SubjectItem {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  tone: 'primary' | 'secondary' | 'tertiary' | 'error';
  modules: SubjectModule[];
}

export interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  dueLabel: string;
  status: AssignmentStatus;
  completed: boolean;
}

export interface ExamCountdown {
  title: string;
  description: string;
  daysLeft: number;
  readiness: number;
}

export interface PlannerTask {
  id: string;
  dateKey: string; // e.g., '2024-10-24'
  title: string;
  category: string;
  priority: PriorityLevel;
  completed: boolean;
}

export interface HabitState {
  hydrationGlasses: number;
  hydrationGoal: number;
  sleepHours: number;
  sleepGoal: number;
  workoutDone: boolean;
}

export interface ExpenseItem {
  id: string;
  label: string;
  category: string;
  amount: number;
  date: string;
}

export interface PlaylistItem {
  id: string;
  title: string;
  artist: string;
  platform: MusicPlatform;
  genre: Exclude<MusicGenre, 'All Genres'>;
  trackCount: number;
  durationLabel: string;
  durationSeconds: number;
  coverUrl: string;
  coverAlt: string;
  soundscape: SoundscapeType;
  sampleTrackTitle: string;
  fallbackGradient: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  elapsedSeconds?: string;
  feedback?: 'up' | 'down' | null;
  isError?: boolean;
  attachmentName?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  icon: string;
  tone: 'primary' | 'secondary' | 'tertiary' | 'error';
  read: boolean;
}

export interface UserProfile {
  name: string;
  firstName: string;
  university: string;
  majorYear: string;
  avatarUrl: string;
  profileHeroUrl: string;
  musicAvatarUrl: string;
  spotifyConnected: boolean;
  appleMusicConnected: boolean;
  googleCalendarConnected: boolean;
  notificationsEnabled: boolean;
}
