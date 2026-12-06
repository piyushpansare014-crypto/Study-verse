import {
  AiChatMessage,
  AppNotification,
  AssignmentItem,
  ClassItem,
  ExamCountdown,
  ExpenseItem,
  HabitState,
  HomeTask,
  PlannerTask,
  PlaylistItem,
  SubjectItem,
  UserProfile,
} from '../types';

export const STITCH_IMAGES = {
  homeAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrDHDIETHG584Y7rh34mby6lVdwPet0AUZqYhdsMTqmEQ1ca8GGC0hox0sK9xyqKiwWMlc0QBfka0yIcSa_AlNfS1Fw5hIbxP52aCqqtfJUOHBiEsyWIIe9J3xhxe0d1TmLsxO0Npyhbs5PBmtdBgUxsCArDVW9Agg1f0gV-wGk90yoKKrlUR6k_qHuo2zEjMorT-FbYEo64AXouqJqVtZrdQe4qxd_0cTh-0j47Ub-yEBcxGQ',
  homeLofiMini:
    'https://lh3.googleusercontent.com/aida/ALJJyrByQETetwO7IHVRZnb0w-zlGphtnvtSJM6Hj3G-wWZ5e91_ntQUP3yswxHNb_M9oRkblzfbqZ5xVNo0xd2tNPUVEaGTgXut2FPlmEYotz3LjV3ErJh__lwtxaFCESVGJOJvoK3AVAE_trKCmWnHsH43CpfDvZ1gIen4-o3RNh1N0uVxXy5WWafs1BwXpvPv4r7p_LuYiDeSHmDuoM9THnVedL8btcWIBwnvUUthHOT8V1psMQ',
  musicAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrATmmnZ-uh2h_UHnf9e_pIPfvN-BrpvapCTYu1TlNI6pC-bMrmZJ2VTGkW4rrJVNtKwyRR4QS6C3xDvSUS0Pz6lsT8XyzImKGvN8nWc5uDVTZcFPLvzIn1UVIIF0p0Z9QXv7XnJ2b28I__qR8iy2_AiZ8QiDq-ednyDpq8qQISkw0be_y5fUR6qRYxPZqyX2Ufwm0ntYIu7eNBWaRP7r5OU-Vg1q6eT7PjGBCZxCeLqDg2lVg',
  playlistLofi:
    'https://lh3.googleusercontent.com/aida/ALJJyrAywVUy3UFokRaYrtR6Fgo-c7BnfNX6WsupBkeJp1yJ5de1-oZ0J2QFocP7hiOVGo7LekCirqEau44SFoGyQcR6pSf685zh4S-mljllUacFTv0-cz-pWJF8T2_GsURVkZzVfjbSfhVDg2ZGOTIbzUpm20ygtVJ6N7_kQMsAsaFNhzM04VOL7KmFjW5iNJxcJFRuyP7lCQig2KwvIAP3wqKeO3eCauHSpPgBFACtfuyDpTxdLA',
  playlistAmbient:
    'https://lh3.googleusercontent.com/aida/ALJJyrBlZ_TWdasr2Rs85FT6ksv0GL6fxEln-cAAEr1gZR9hL7_WbwPoP5I_uGt4j7BKHKljhv308fUExEjhBqU8kCPAeA9OxTST-37RNRj0z4aPVUsIp8Zm7whtFUtc9IaqoRn-zOjzFF1TICZCZWiBGdOUPR6eeRgkLYVntS6wrraq9-z8JfXrQ2mOz4Dh1EsnB8uTIjOXqjUbgIezSjTEq13lvHAVTh_A0cKufP45mF_g9G6geg',
  playlistAlpha:
    'https://lh3.googleusercontent.com/aida/ALJJyrA6R5AUzenqpzgCw64yHdETWhLd94NhjmnPRY9ty-7jRzEMqZQ5hldUEJBZADmJLTsIMlUd-OBUhQ-VG4AnJyrkoejtTbGZ4hpqqTdTw8W96j6fQai5c8VnjcTtJeksH_7VlrZ1phIYFSA87oVM-Q7xVkalHLntmiLCXV6IUN3TG21HmwBxDOy7OHoPIWL2IRXUsmXwes27AKDuZH_XBDeQZxv_kJp1WzJykVswYOCK2qnsNQ',
  playerDockMini:
    'https://lh3.googleusercontent.com/aida/ALJJyrCzkjxTkCYqpVOIFzPEwAsCwhA8lsrLVGV7J0PuXhWnEzhV_wahzo70L46-YY4TsdwGw3YX4dYOK7BirYbIffvWkHi9dycFG0tD6mmv9Fqf5f8P9wiL0-8EKBUEYVxdRiJ5giYsbao2_hie1teewDHYvgImT-1BN8ziFjWYjwpMyuW9MrpzBOMOn7OFEb3qB5VE1vn9MFZnHqsvwh3v2kwU237Rp1sfr-uRprlpTOqezavBag',
  profileTopAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrDCK-DonB2JPt7gZiPnUeEb0BgQRnsYJhnj0hRPyu0Xd3IZA36H2in4VSRMSVzTG47sAYyixLaEEPyO0G2JXD6a0LSMukWvKRxyLPQpY5y1AVlZm3okO32Mtb0cChw2pg9W-F3wlAG0TBjMzlwR_tVkGui-VnOsk59qDjpmlJjGCs7yoRvrqZDzcsOueEE3js3tDRi0K7AMhoEIEVOnNocW9BduwKtGEvipBi7MN-K-1U6C',
  profileHeroAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrD8YRiDwqrcEqO4F8UQ8WNmmAYGMe1KRej7rqBDT49ZsprerXtkjpkD6vGB8pQzU-6xcaYb9US_U1qJAo0iHqOelyKQytG_IwK_xQyaiejL0Ka5fBXmTfo0hiddkAs9Ef7zxN2vtoyAsse2_aWLXT9NGBmwr3rZ3BuFokOPVw1Pv4d8Oustx2AbBR9juvcJxYiKWAH7trHxImbA6KilzcP65ZSij2e5pNpTicO8Arid9eqc',
};

export const INITIAL_PROFILE: UserProfile = {
  name: 'Alex Chen',
  firstName: 'Alex',
  university: 'Stanford University',
  majorYear: 'Computer Science - Junior',
  avatarUrl: STITCH_IMAGES.homeAvatar,
  profileHeroUrl: STITCH_IMAGES.profileHeroAvatar,
  musicAvatarUrl: STITCH_IMAGES.musicAvatar,
  spotifyConnected: true,
  appleMusicConnected: true,
  googleCalendarConnected: true,
  notificationsEnabled: true,
};

export const MOTIVATION_QUOTES: string[] = [
  'Small progress each day adds up to big results',
  'Consistency beats intensity when mastering hard concepts',
  'Focus on the next 25 minutes—momentum handles the rest',
  'Clarity comes from solving one problem at a time',
];

export const INITIAL_CLASSES: ClassItem[] = [
  {
    id: 'cls-1',
    title: 'Math 101: Calculus',
    location: 'Lecture Hall 4B',
    instructor: 'Prof. Vance',
    time: '10:00 AM',
    countdown: 'In 45 mins',
    icon: 'calculate',
    tone: 'primary',
  },
  {
    id: 'cls-2',
    title: 'Physics Lab',
    location: 'Science Wing',
    instructor: 'Lab 3',
    time: '2:00 PM',
    countdown: 'Today',
    icon: 'science',
    tone: 'tertiary',
  },
  {
    id: 'cls-3',
    title: 'CS 161: Algorithms',
    location: 'Gates Hall 104',
    instructor: 'Dr. Patel',
    time: '4:30 PM',
    countdown: 'Today',
    icon: 'code',
    tone: 'secondary',
  },
];

export const INITIAL_HOME_TASKS: HomeTask[] = [
  {
    id: 'ht-1',
    title: 'Submit Linear Algebra Homework',
    subject: 'Math',
    completed: true,
  },
  {
    id: 'ht-2',
    title: 'Read Chapter 4 of Physics Text',
    subject: 'Physics',
    completed: false,
  },
];

export const INITIAL_EXAM: ExamCountdown = {
  title: 'Calculus Midterm',
  description: 'Covers limits, derivatives, and applications of integration. Room 402.',
  daysLeft: 4,
  readiness: 75,
};

export const INITIAL_SUBJECTS: SubjectItem[] = [
  {
    id: 'sub-cs',
    name: 'Computer Science',
    subtitle: 'Data Structures & Algorithms',
    icon: 'code',
    tone: 'primary',
    modules: [
      { id: 'cs-1', title: 'Asymptotic Analysis & Recurrences', completed: true },
      { id: 'cs-2', title: 'Balanced Trees & Heaps', completed: true },
      { id: 'cs-3', title: 'Graph Traversal & Shortest Paths', completed: false },
    ],
  },
  {
    id: 'sub-math',
    name: 'Mathematics',
    subtitle: 'Advanced Calculus II',
    icon: 'functions',
    tone: 'secondary',
    modules: [
      { id: 'm-1', title: 'Limits & Continuity Proofs', completed: true },
      { id: 'm-2', title: 'Techniques of Integration', completed: true },
      { id: 'm-3', title: 'Improper Integrals', completed: true },
      { id: 'm-4', title: 'Infinite Sequences & Series', completed: false },
      { id: 'm-5', title: 'Taylor & Maclaurin Polynomials', completed: false },
    ],
  },
  {
    id: 'sub-phys',
    name: 'Physics',
    subtitle: 'Quantum Mechanics',
    icon: 'science',
    tone: 'tertiary',
    modules: [
      { id: 'p-1', title: 'Wave-Particle Duality', completed: true },
      { id: 'p-2', title: 'Schrödinger Equation in 1D', completed: false },
    ],
  },
  {
    id: 'sub-lit',
    name: 'Literature',
    subtitle: 'Modern Poetry & Prose',
    icon: 'menu_book',
    tone: 'error',
    modules: [
      { id: 'l-1', title: 'Early Modernist Movements', completed: true },
      { id: 'l-2', title: 'Close Reading Seminar Notes', completed: true },
      { id: 'l-3', title: 'Post-War Narrative Voice', completed: true },
      { id: 'l-4', title: 'Final Comparative Essay', completed: false },
    ],
  },
];

export const SUBJECT_PROGRESS_OVERRIDE: Record<string, number> = {
  'sub-cs': 80,
  'sub-math': 60,
  'sub-phys': 45,
  'sub-lit': 90,
};

export const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'asg-1',
    title: 'Binary Search Tree Implementation',
    subject: 'Computer Science',
    dueLabel: 'Due Tomorrow',
    status: 'Pending',
    completed: false,
  },
  {
    id: 'asg-2',
    title: 'Integration Problem Set #4',
    subject: 'Mathematics',
    dueLabel: 'Due in 2 days',
    status: 'In Progress',
    completed: false,
  },
  {
    id: 'asg-3',
    title: 'Quantum Wave Function Lab Report',
    subject: 'Physics',
    dueLabel: 'Completed',
    status: 'Done',
    completed: true,
  },
];

export const INITIAL_PLANNER_DATE = '2024-10-24';

export const INITIAL_PLANNER_TASKS: PlannerTask[] = [
  {
    id: 'pt-1',
    dateKey: '2024-10-24',
    title: 'Complete Quantum Physics Problem Set',
    category: 'Academics',
    priority: 'High Priority',
    completed: true,
  },
  {
    id: 'pt-2',
    dateKey: '2024-10-24',
    title: 'Draft Research Paper Outline',
    category: 'Study',
    priority: 'Medium',
    completed: false,
  },
  {
    id: 'pt-3',
    dateKey: '2024-10-24',
    title: 'Review Literature Notes for Seminar',
    category: 'Academics',
    priority: 'Low',
    completed: false,
  },
  {
    id: 'pt-4',
    dateKey: '2024-10-25',
    title: 'Calculus Midterm Practice Exam #2',
    category: 'Academics',
    priority: 'High Priority',
    completed: false,
  },
  {
    id: 'pt-5',
    dateKey: '2024-10-25',
    title: 'Sync with CS Lab Partner',
    category: 'Study',
    priority: 'Medium',
    completed: false,
  },
  {
    id: 'pt-6',
    dateKey: '2024-10-23',
    title: 'Submit Physics Lab Safety Form',
    category: 'Academics',
    priority: 'Low',
    completed: true,
  },
];

export const INITIAL_HABITS: HabitState = {
  hydrationGlasses: 6,
  hydrationGoal: 8,
  sleepHours: 7.5,
  sleepGoal: 8.0,
  workoutDone: true,
};

export const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: 'exp-1',
    label: 'Calculus Workbook & Notes',
    category: 'Books',
    amount: 24,
    date: 'Oct 21',
  },
  {
    id: 'exp-2',
    label: 'Campus Café Iced Latte (x3)',
    category: 'Coffee',
    amount: 15,
    date: 'Oct 22',
  },
  {
    id: 'exp-3',
    label: 'Index Cards & Highlighters',
    category: 'Supplies',
    amount: 6,
    date: 'Oct 24',
  },
];

export const INITIAL_PLAYLISTS: PlaylistItem[] = [
  {
    id: 'pl-1',
    title: 'Deep Focus Lofi Beats',
    artist: 'StudyLofi',
    platform: 'Spotify',
    genre: 'Lofi',
    trackCount: 48,
    durationLabel: '2h 45m',
    durationSeconds: 214,
    coverUrl: STITCH_IMAGES.playlistLofi,
    coverAlt: 'Abstract minimalist digital artwork featuring soft indigo and emerald glowing geometric waves',
    soundscape: 'lofi',
    sampleTrackTitle: 'Midnight Coffee & Code',
    fallbackGradient: 'from-indigo-600/50 via-violet-800/60 to-emerald-600/40',
  },
  {
    id: 'pl-2',
    title: 'Ambient Cinematic Study',
    artist: 'Atmosphere Lab',
    platform: 'Apple Music',
    genre: 'Ambient',
    trackCount: 24,
    durationLabel: '1h 20m',
    durationSeconds: 268,
    coverUrl: STITCH_IMAGES.playlistAmbient,
    coverAlt: 'Minimalist library interior with soft ambient purple and teal lighting',
    soundscape: 'ambient',
    sampleTrackTitle: 'Quiet Reading Hall',
    fallbackGradient: 'from-violet-700/60 via-slate-800/80 to-teal-500/40',
  },
  {
    id: 'pl-3',
    title: 'Brainwave Alpha Focus',
    artist: 'NeuroFlow Audio',
    platform: 'YouTube Music',
    genre: 'Binaural Beats',
    trackCount: 60,
    durationLabel: '3h 10m',
    durationSeconds: 300,
    coverUrl: STITCH_IMAGES.playlistAlpha,
    coverAlt: 'Calming organic fluid textures in dark emerald and deep navy blue tones',
    soundscape: 'binaural',
    sampleTrackTitle: '10Hz Alpha Retention Wave',
    fallbackGradient: 'from-emerald-700/60 via-cyan-900/70 to-indigo-900/80',
  },
  {
    id: 'pl-4',
    title: 'Lofi Study Beats',
    artist: 'Chillhop Music',
    platform: 'Spotify',
    genre: 'Focus',
    trackCount: 36,
    durationLabel: '1h 55m',
    durationSeconds: 192,
    coverUrl: STITCH_IMAGES.homeLofiMini,
    coverAlt: 'Cozy lofi study room with warm desk lamp and rainy window',
    soundscape: 'rain',
    sampleTrackTitle: 'Relax & Focus — Rainy Desk',
    fallbackGradient: 'from-purple-700/60 via-indigo-900/70 to-amber-600/30',
  },
  {
    id: 'pl-5',
    title: 'Nocturnes for Late Reading',
    artist: 'Conservatory Keys',
    platform: 'Apple Music',
    genre: 'Classical',
    trackCount: 19,
    durationLabel: '1h 12m',
    durationSeconds: 242,
    coverUrl: STITCH_IMAGES.playerDockMini,
    coverAlt: 'Abstract gradients of indigo and violet representing classical piano resonance',
    soundscape: 'classical',
    sampleTrackTitle: 'Soft Prelude in C Minor',
    fallbackGradient: 'from-indigo-500/50 via-purple-900/80 to-slate-900',
  },
  {
    id: 'pl-6',
    title: 'Rainy Campus Synth Tape',
    artist: 'IndieTape Collective',
    platform: 'SoundCloud',
    genre: 'Lofi',
    trackCount: 28,
    durationLabel: '1h 38m',
    durationSeconds: 205,
    coverUrl: STITCH_IMAGES.playlistLofi,
    coverAlt: 'Deep indigo geometric waves for late night coding sessions',
    soundscape: 'lofi',
    sampleTrackTitle: 'Late Night Quad Walk',
    fallbackGradient: 'from-fuchsia-800/50 via-indigo-900/80 to-slate-950',
  },
];

export const INITIAL_AI_MESSAGES: AiChatMessage[] = [
  {
    id: 'ai-1',
    role: 'user',
    text: 'Can you explain quantum superposition simply?',
    timestamp: 'Today, 10:42 AM',
  },
  {
    id: 'ai-2',
    role: 'model',
    text: `Think of quantum superposition like spinning a coin on a table. While it's spinning blurrily, it isn't strictly heads or tails—it's effectively **both at the same time** until it stops and is observed.

Key Takeaways:
- Particles can exist in multiple states simultaneously.
- Measurement forces the system to collapse into a single definitive state.
- Fundamental principle underlying quantum computing processing power.

\`\`\`python qubit_simulation.py
import numpy as np

# Representing a qubit in superposition (equal probability of 0 and 1)
alpha = 1 / np.sqrt(2)
beta = 1 / np.sqrt(2)

qubit_state = np.array([alpha, beta])
print("Superposition State Vector:", qubit_state)
\`\`\``,
    timestamp: 'Today, 10:42 AM',
    elapsedSeconds: '0.8',
    feedback: null,
  },
];

export const AI_QUICK_PROMPTS = [
  { label: 'Summarize my notes', icon: 'notes', tone: 'primary' as const },
  { label: 'Generate quiz questions', icon: 'quiz', tone: 'tertiary' as const },
  { label: 'Study schedule help', icon: 'calendar_month', tone: 'secondary' as const },
  { label: 'Solve calculus limit', icon: 'functions', tone: 'primary' as const },
  { label: 'Explain quantum entanglement', icon: 'science', tone: 'tertiary' as const },
  { label: 'Generate 5 MCQs on algorithms', icon: 'quiz', tone: 'secondary' as const },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    title: 'Math 101: Calculus starts in 45 mins',
    detail: 'Lecture Hall 4B • Prof. Vance',
    time: '9:15 AM',
    icon: 'calculate',
    tone: 'primary',
    read: false,
  },
  {
    id: 'n-2',
    title: 'Calculus Midterm in 4 days',
    detail: 'Readiness is at 75%. Complete Integration Problem Set #4.',
    time: '8:30 AM',
    icon: 'event',
    tone: 'error',
    read: false,
  },
  {
    id: 'n-3',
    title: 'Daily Focus Goal 75% reached',
    detail: '1.5 hours remaining to hit your 6 hr study target.',
    time: 'Yesterday',
    icon: 'trending_up',
    tone: 'tertiary',
    read: true,
  },
];
