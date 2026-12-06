import { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  timerRunning?: boolean;
  musicPlaying?: boolean;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'study', label: 'Study', icon: 'timer' },
  { id: 'music', label: 'Music', icon: 'headset' },
  { id: 'planner', label: 'Planner', icon: 'calendar_today' },
  { id: 'ai', label: 'AI', icon: 'smart_toy' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export function BottomNav({
  activeTab,
  onSelectTab,
  timerRunning,
  musicPlaying,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto w-full md:max-w-4xl flex justify-around items-center px-2 py-2 bg-surface/85 backdrop-blur-md border-t border-outline-variant/25 md:border-x rounded-t-3xl shadow-lg dark:shadow-none">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const showLiveIndicator =
            (item.id === 'study' && timerRunning && !isActive) ||
            (item.id === 'music' && musicPlaying && !isActive);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-w-[52px] min-h-[48px] px-3 py-1.5 rounded-2xl transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? 'bg-secondary-container text-on-secondary-container scale-[0.98]'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] ${
                  isActive ? 'icon-filled' : ''
                }`}
              >
                {item.icon}
              </span>
              <span
                className={`text-[10px] leading-[14px] tracking-[0.02em] mt-0.5 whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
              {showLiveIndicator && (
                <span
                  aria-label="Active"
                  className="absolute top-1.5 right-2.5 w-1.5 h-1.5 rounded-full bg-tertiary"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
