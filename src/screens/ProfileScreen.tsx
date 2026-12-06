import { FormEvent, useState } from 'react';
import { AccentPreset, UserProfile } from '../types';
import { STITCH_IMAGES } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

interface ProfileScreenProps {
  profile: UserProfile;
  unreadCount: number;
  onOpenNotifications: () => void;
  onUpdateProfile: (next: UserProfile) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  accent: AccentPreset;
  onSelectAccent: (accent: AccentPreset) => void;
  onResetAppData: () => void;
}

const ACCENT_OPTIONS: Array<{ id: AccentPreset; label: string; swatch: string }> = [
  { id: 'indigo', label: 'Indigo', swatch: '#8083ff' },
  { id: 'violet', label: 'Violet', swatch: '#571bc1' },
  { id: 'emerald', label: 'Emerald', swatch: '#4edea3' },
];

export function ProfileScreen({
  profile,
  unreadCount,
  onOpenNotifications,
  onUpdateProfile,
  darkMode,
  onToggleDarkMode,
  accent,
  onSelectAccent,
  onResetAppData,
}: ProfileScreenProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [uniInput, setUniInput] = useState(profile.university);
  const [majorInput, setMajorInput] = useState(profile.majorYear);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = nameInput.trim() || profile.name;
    onUpdateProfile({
      ...profile,
      name: cleanedName,
      firstName: cleanedName.split(/\s+/)[0] || cleanedName,
      university: uniInput.trim() || profile.university,
      majorYear: majorInput.trim() || profile.majorYear,
    });
    setEditingProfile(false);
  };

  const handleSavePassword = (e: FormEvent) => {
    e.preventDefault();
    if (!newPw.trim()) return;
    setPasswordSaved(true);
    setCurrentPw('');
    setNewPw('');
    window.setTimeout(() => {
      setPasswordSaved(false);
      setPasswordModalOpen(false);
    }, 1100);
  };

  return (
    <div className="min-h-screen pb-28">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-outline-variant/15">
        <div className="max-w-4xl mx-auto flex justify-between items-center px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-variant flex items-center justify-center shrink-0">
              <SafeImage
                src={STITCH_IMAGES.profileTopAvatar}
                alt="Profile thumbnail"
                fallbackIcon="person"
              />
            </div>
            <h1 className="text-[20px] leading-[28px] font-extrabold text-primary">
              Profile &amp; Settings
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-all duration-200 cursor-pointer"
          >
            <span className="material-symbols-outlined">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
            )}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-5 space-y-6">
        {/* Student Profile Card */}
        <section className="bg-surface-container rounded-xl p-6 shadow-lg flex flex-col items-center text-center gap-4 relative overflow-hidden border border-outline-variant/20">
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-primary-container/20 rounded-full blur-2xl pointer-events-none" />
          <button
            type="button"
            onClick={() => {
              setNameInput(profile.name);
              setUniInput(profile.university);
              setMajorInput(profile.majorYear);
              setEditingProfile((v) => !v);
            }}
            aria-label="Edit profile"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-surface-container-high/80 text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              {editingProfile ? 'close' : 'edit'}
            </span>
          </button>

          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary shadow-md relative">
            <SafeImage
              src={profile.profileHeroUrl}
              alt={`${profile.name} portrait`}
              fallbackIcon="person"
            />
          </div>

          {editingProfile ? (
            <form onSubmit={handleSaveProfile} className="w-full max-w-sm space-y-3 text-left">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Full name"
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                value={uniInput}
                onChange={(e) => setUniInput(e.target.value)}
                placeholder="University"
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
              <input
                type="text"
                value={majorInput}
                onChange={(e) => setMajorInput(e.target.value)}
                placeholder="Major & Year"
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Save Profile
              </button>
            </form>
          ) : (
            <>
              <div>
                <h2 className="text-[24px] leading-[32px] font-semibold text-on-surface">
                  {profile.name}
                </h2>
                <p className="text-[14px] text-on-surface-variant mt-1">{profile.university}</p>
              </div>
              <div className="inline-flex items-center px-4 py-1.5 bg-surface-container-high rounded-full text-[14px] font-medium text-primary">
                {profile.majorYear}
              </div>
            </>
          )}
        </section>

        {/* Connected Accounts Section */}
        <section className="space-y-3">
          <h3 className="text-[20px] leading-[28px] font-semibold text-on-surface">
            Connected Accounts
          </h3>
          <div className="space-y-2.5">
            {/* Spotify */}
            <div className="bg-surface-container flex items-center justify-between gap-3 p-4 rounded-xl border border-outline-variant/20">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-tertiary shrink-0">
                  <span className="material-symbols-outlined icon-filled">headset</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-on-surface">Spotify</p>
                  <p className="text-[12px] text-on-surface-variant truncate">
                    Connected for focus playlists
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateProfile({ ...profile, spotifyConnected: !profile.spotifyConnected })
                }
                className={`px-4 py-1.5 text-[12px] rounded-full font-bold transition-colors cursor-pointer shrink-0 ${
                  profile.spotifyConnected
                    ? 'bg-tertiary-container/30 text-tertiary'
                    : 'bg-surface-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {profile.spotifyConnected ? 'Connected' : 'Connect'}
              </button>
            </div>

            {/* Google Calendar */}
            <div className="bg-surface-container flex items-center justify-between gap-3 p-4 rounded-xl border border-outline-variant/20">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined icon-filled">calendar_today</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-on-surface">Google Calendar</p>
                  <p className="text-[12px] text-on-surface-variant truncate">
                    Syncing class schedule &amp; exams
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateProfile({
                    ...profile,
                    googleCalendarConnected: !profile.googleCalendarConnected,
                  })
                }
                className={`px-4 py-1.5 text-[12px] rounded-full font-bold transition-colors cursor-pointer shrink-0 ${
                  profile.googleCalendarConnected
                    ? 'bg-tertiary-container/30 text-tertiary'
                    : 'bg-surface-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {profile.googleCalendarConnected ? 'Connected' : 'Connect'}
              </button>
            </div>
          </div>
        </section>

        {/* App Preferences */}
        <section className="space-y-3">
          <h3 className="text-[20px] leading-[28px] font-semibold text-on-surface">
            App Preferences
          </h3>
          <div className="bg-surface-container rounded-xl p-6 space-y-5 border border-outline-variant/20">
            {/* Dark/Light Mode */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary">
                  {darkMode ? 'dark_mode' : 'light_mode'}
                </span>
                <div>
                  <p className="text-[14px] font-medium text-on-surface">Dark Mode</p>
                  <p className="text-[12px] text-on-surface-variant">
                    {darkMode ? 'Immersive dark aesthetic' : 'Clean daylight aesthetic'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                aria-label="Toggle dark mode"
                onClick={onToggleDarkMode}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  darkMode ? 'bg-primary-container' : 'bg-surface-variant'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
                    darkMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Accent Color Selector */}
            <div className="space-y-2.5 pt-4 border-t border-outline-variant/30">
              <p className="text-[14px] font-medium text-on-surface">Accent Color</p>
              <div className="flex items-center gap-4">
                {ACCENT_OPTIONS.map((opt) => {
                  const selected = accent === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectAccent(opt.id)}
                      aria-label={`${opt.label} accent color`}
                      aria-pressed={selected}
                      style={{ backgroundColor: opt.swatch }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-offset-surface-container ring-primary scale-105'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {selected && (
                        <span className="material-symbols-outlined text-white text-[14px] font-bold">
                          check
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notifications Toggle */}
            <div className="flex items-center justify-between gap-4 pt-4 border-t border-outline-variant/30">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary">
                  notifications_active
                </span>
                <div>
                  <p className="text-[14px] font-medium text-on-surface">Notifications</p>
                  <p className="text-[12px] text-on-surface-variant">
                    Study reminders &amp; alerts
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.notificationsEnabled}
                aria-label="Toggle notifications"
                onClick={() =>
                  onUpdateProfile({
                    ...profile,
                    notificationsEnabled: !profile.notificationsEnabled,
                  })
                }
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  profile.notificationsEnabled ? 'bg-primary-container' : 'bg-surface-variant'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
                    profile.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Logout and Security Settings */}
        <section className="space-y-3">
          <h3 className="text-[20px] leading-[28px] font-semibold text-on-surface">
            Security &amp; Session
          </h3>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="w-full bg-surface-container hover:bg-surface-variant text-on-surface p-4 rounded-xl flex items-center justify-between transition-colors cursor-pointer border border-outline-variant/20"
            >
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-outline">lock</span>
                <span className="text-[14px] font-medium">Change Password</span>
              </div>
              <span className="material-symbols-outlined text-outline">chevron_right</span>
            </button>
            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="w-full bg-error-container/20 hover:bg-error-container/30 text-error p-4 rounded-xl flex items-center justify-between transition-colors cursor-pointer border border-error/20"
            >
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-error">logout</span>
                <span className="text-[14px] font-bold">Log Out</span>
              </div>
              <span className="material-symbols-outlined text-error">chevron_right</span>
            </button>
          </div>
        </section>
      </main>

      {/* Change Password Modal */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPasswordModalOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Change password"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-surface-container border border-outline-variant/50 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-semibold text-on-surface">Change Password</h3>
            {passwordSaved ? (
              <div className="py-4 text-center text-tertiary flex flex-col items-center gap-2">
                <span className="material-symbols-outlined icon-filled text-[32px]">
                  check_circle
                </span>
                <p className="text-sm font-medium">Password updated</p>
              </div>
            ) : (
              <form onSubmit={handleSavePassword} className="space-y-3">
                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="Current password"
                  required
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="New password"
                  required
                  minLength={6}
                  className="w-full bg-surface-container-low border border-outline-variant/40 rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:bg-surface-variant cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    Update
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Log Out / Reset Modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Session options"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-surface-container border border-outline-variant/50 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-semibold text-on-surface">Log Out &amp; Reset</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Your STUDYVERSE workspace is saved locally in this browser. Resetting will restore default sample classes, tasks, habits, and chat history.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:bg-surface-variant cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAppData();
                  setLogoutModalOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-error-container text-on-error-container text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Reset Workspace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
