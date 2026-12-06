import { AppNotification } from '../types';

interface NotificationsDrawerProps {
  open: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onToggleRead: (id: string) => void;
}

const TONE_CLASSES: Record<AppNotification['tone'], string> = {
  primary: 'bg-primary-container/20 text-primary',
  secondary: 'bg-secondary-container/25 text-secondary',
  tertiary: 'bg-tertiary-container/25 text-tertiary',
  error: 'bg-error-container/30 text-error',
};

export function NotificationsDrawer({
  open,
  notifications,
  onClose,
  onMarkAllRead,
  onToggleRead,
}: NotificationsDrawerProps) {
  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-black/50 backdrop-blur-sm p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Notifications"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm mt-14 bg-surface-container border border-outline-variant/40 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
          <div>
            <h2 className="text-base font-semibold text-on-surface">Notifications</h2>
            <p className="text-xs text-on-surface-variant">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-medium text-primary hover:underline px-2 py-1 cursor-pointer"
              >
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>
        <div className="divide-y divide-outline-variant/20 max-h-[65vh] overflow-y-auto">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleRead(item.id)}
              className={`w-full text-left px-5 py-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-surface-container-high/60 ${
                item.read ? 'opacity-65' : ''
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${TONE_CLASSES[item.tone]}`}
              >
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-on-surface truncate">{item.title}</p>
                  <span className="text-[11px] text-on-surface-variant shrink-0">{item.time}</span>
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5">{item.detail}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
