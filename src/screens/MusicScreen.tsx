import { useMemo, useState } from 'react';
import {
  MusicGenre,
  MusicPlatform,
  PlaylistItem,
  TabId,
  UserProfile,
} from '../types';
import { STITCH_IMAGES } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

interface MusicScreenProps {
  profile: UserProfile;
  unreadCount: number;
  onOpenNotifications: () => void;
  onNavigate: (tab: TabId) => void;
  onTogglePlatformConnection: (platform: 'spotify' | 'apple') => void;
  playlists: PlaylistItem[];
  currentPlaylistId: string;
  isPlaying: boolean;
  progressSeconds: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  onSelectPlaylist: (id: string, autoPlay?: boolean) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
}

const PLATFORMS: Array<{ id: MusicPlatform | 'All'; label: string; icon: string }> = [
  { id: 'Spotify', label: 'Spotify', icon: 'radio' },
  { id: 'Apple Music', label: 'Apple Music', icon: 'queue_music' },
  { id: 'YouTube Music', label: 'YouTube Music', icon: 'smart_display' },
  { id: 'SoundCloud', label: 'SoundCloud', icon: 'headphones' },
];

const GENRES: MusicGenre[] = [
  'All Genres',
  'Lofi',
  'Focus',
  'Ambient',
  'Classical',
  'Binaural Beats',
];

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function MusicScreen({
  profile,
  unreadCount,
  onOpenNotifications,
  onNavigate,
  onTogglePlatformConnection,
  playlists,
  currentPlaylistId,
  isPlaying,
  progressSeconds,
  volume,
  shuffle,
  repeat,
  onSelectPlaylist,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onToggleRepeat,
}: MusicScreenProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<MusicPlatform | 'All'>('Spotify');
  const [showAllPlatforms, setShowAllPlatforms] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState<MusicGenre>('All Genres');
  const [searchQuery, setSearchQuery] = useState('');
  const [manageOpen, setManageOpen] = useState(false);

  const currentPlaylist =
    playlists.find((p) => p.id === currentPlaylistId) ?? playlists[0];

  const visiblePlaylists = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return playlists.filter((pl) => {
      if (!showAllPlatforms && selectedPlatform !== 'All' && pl.platform !== selectedPlatform) {
        return false;
      }
      if (selectedGenre !== 'All Genres' && pl.genre !== selectedGenre) {
        return false;
      }
      if (q) {
        return (
          pl.title.toLowerCase().includes(q) ||
          pl.artist.toLowerCase().includes(q) ||
          pl.genre.toLowerCase().includes(q) ||
          pl.sampleTrackTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [playlists, selectedPlatform, showAllPlatforms, selectedGenre, searchQuery]);

  const progressPct = Math.min(
    100,
    (progressSeconds / Math.max(1, currentPlaylist.durationSeconds)) * 100
  );

  const connectedSummary = [
    profile.spotifyConnected ? 'Spotify' : null,
    profile.appleMusicConnected ? 'Apple Music' : null,
  ]
    .filter(Boolean)
    .join(' & ');

  return (
    <div className="min-h-screen flex flex-col pb-48">
      {/* TopAppBar */}
      <header className="bg-surface/95 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant/15">
        <div className="max-w-4xl mx-auto flex justify-between items-center px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Open profile"
              className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden flex items-center justify-center border border-outline-variant cursor-pointer"
            >
              <SafeImage
                src={profile.musicAvatarUrl}
                alt="Student listener avatar"
                fallbackIcon="person"
              />
            </button>
            <div>
              <p className="text-[10px] leading-[14px] font-medium text-on-surface-variant">
                Music Library
              </p>
              <h1 className="text-[20px] leading-[28px] font-semibold text-primary">
                Universal Hub
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-5 space-y-6 max-w-4xl mx-auto w-full">
        {/* Connected Accounts Status Banner */}
        <div className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
              <span className="material-symbols-outlined icon-filled">hub</span>
            </div>
            <div>
              <h2 className="text-[14px] leading-[20px] text-on-surface font-bold">
                Connected Platforms
              </h2>
              <p className="text-[12px] leading-[16px] text-on-surface-variant">
                {connectedSummary
                  ? `${connectedSummary} linked • Ambient audio ready`
                  : 'No external platforms linked'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-tertiary-container/30 text-tertiary text-[10px] font-semibold">
              {connectedSummary ? 'Synced' : 'Offline'}
            </span>
            <button
              type="button"
              onClick={() => setManageOpen(true)}
              className="px-4 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-[12px] font-medium text-primary transition-all cursor-pointer"
            >
              Manage
            </button>
          </div>
        </div>

        {/* Platform Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {PLATFORMS.map((p) => {
            const isSelected = selectedPlatform === p.id && !showAllPlatforms;
            const isDefaultSpotify = p.id === 'Spotify' && showAllPlatforms && selectedPlatform === 'Spotify';
            const active = isSelected || isDefaultSpotify;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (selectedPlatform === p.id && !showAllPlatforms) {
                    setShowAllPlatforms(true);
                  } else {
                    setSelectedPlatform(p.id);
                    setShowAllPlatforms(false);
                  }
                }}
                className={`px-5 py-2 rounded-xl text-[14px] leading-[20px] flex items-center gap-2 shrink-0 transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary-container text-on-primary-container font-bold'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-variant hover:text-on-surface font-medium'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] ${active ? 'icon-filled' : ''}`}>
                  {p.icon}
                </span>
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search Bar & Filters */}
        <div className="space-y-4">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search study playlists, ambient tracks, artists..."
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-xl pl-12 pr-10 py-3 text-[14px] text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>

          {/* Genre & Mood Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {GENRES.map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-4 py-1.5 rounded-full text-[12px] leading-[16px] shrink-0 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-secondary-container text-on-secondary-container font-bold'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-outline-variant/60 font-medium'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>

        {/* Recently Played Study Playlists */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface">
              Recently Played Study Playlists
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowAllPlatforms(true);
                setSelectedGenre('All Genres');
                setSearchQuery('');
              }}
              className="text-[14px] font-medium text-primary hover:underline cursor-pointer"
            >
              See All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {visiblePlaylists.map((pl) => {
              const isCurrent = pl.id === currentPlaylist.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    if (isCurrent) {
                      onTogglePlay();
                    } else {
                      onSelectPlaylist(pl.id, true);
                    }
                  }}
                  className={`text-left bg-surface-container-low rounded-xl p-4 border transition-all group cursor-pointer ${
                    isCurrent
                      ? 'border-primary shadow-md'
                      : 'border-outline-variant/50 hover:border-primary'
                  }`}
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden mb-4">
                    <SafeImage
                      src={pl.coverUrl}
                      alt={pl.coverAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackIcon="graphic_eq"
                      fallbackGradient={pl.fallbackGradient}
                    />
                    <div
                      className={`absolute inset-0 bg-black/40 transition-opacity flex items-center justify-center ${
                        isCurrent && isPlaying
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg">
                        <span className="material-symbols-outlined icon-filled">
                          {isCurrent && isPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </div>
                    </div>
                    <span className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/65 backdrop-blur-md text-[10px] font-medium text-white tabular-nums">
                      {pl.durationLabel}
                    </span>
                  </div>
                  <h3 className="text-[14px] leading-[20px] text-on-surface font-bold truncate">
                    {pl.title}
                  </h3>
                  <p className="text-[12px] leading-[16px] text-on-surface-variant truncate">
                    {pl.platform} • {pl.trackCount} tracks
                  </p>
                </button>
              );
            })}
          </div>

          {visiblePlaylists.length === 0 && (
            <div className="bg-surface-container-low rounded-xl p-8 text-center border border-outline-variant/30">
              <p className="text-sm text-on-surface-variant">
                No playlists match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowAllPlatforms(true);
                  setSelectedGenre('All Genres');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                Show all playlists
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Interactive Player Dock (Sticky above Bottom Nav) */}
      <div className="fixed bottom-[72px] left-0 right-0 px-4 sm:px-6 z-40 pointer-events-none">
        <div className="max-w-4xl mx-auto pointer-events-auto bg-surface/92 backdrop-blur-xl border border-outline-variant/60 rounded-2xl p-4 shadow-2xl flex flex-col gap-3">
          {/* Interactive Progress Bar */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-on-surface-variant tabular-nums w-8 text-right">
              {formatTime(progressSeconds)}
            </span>
            <div
              role="slider"
              aria-label="Track progress"
              aria-valuemin={0}
              aria-valuemax={currentPlaylist.durationSeconds}
              aria-valuenow={Math.floor(progressSeconds)}
              tabIndex={0}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                onSeek(ratio * currentPlaylist.durationSeconds);
              }}
              className="flex-1 bg-surface-variant h-1.5 rounded-full overflow-hidden cursor-pointer relative"
            >
              <div
                className="bg-primary h-full rounded-full transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[10px] text-on-surface-variant tabular-nums w-8">
              {formatTime(currentPlaylist.durationSeconds)}
            </span>
          </div>

          {/* Player Controls Layout */}
          <div className="flex items-center justify-between gap-3">
            {/* Current Track Info */}
            <div className="flex items-center gap-3 min-w-0 flex-1 sm:w-1/3">
              <div className="w-11 h-11 rounded-lg bg-surface-container-high overflow-hidden shrink-0">
                <SafeImage
                  src={
                    currentPlaylist.id === 'pl-1'
                      ? STITCH_IMAGES.playerDockMini
                      : currentPlaylist.coverUrl
                  }
                  alt={currentPlaylist.coverAlt}
                  fallbackIcon="album"
                  fallbackGradient={currentPlaylist.fallbackGradient}
                />
              </div>
              <div className="min-w-0">
                <h4 className="text-[13px] sm:text-[14px] text-on-surface font-bold truncate">
                  {currentPlaylist.sampleTrackTitle}
                </h4>
                <p className="text-[11px] sm:text-[12px] text-on-surface-variant truncate">
                  {currentPlaylist.artist} • {currentPlaylist.platform}
                </p>
              </div>
            </div>

            {/* Center Controls */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Toggle shuffle"
                className={`hidden xs:flex p-1.5 rounded-full transition-all cursor-pointer ${
                  shuffle ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">shuffle</span>
              </button>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous track"
                className="text-on-surface hover:text-primary transition-all cursor-pointer p-1"
              >
                <span className="material-symbols-outlined text-[24px]">skip_previous</span>
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg cursor-pointer"
              >
                <span className="material-symbols-outlined icon-filled text-[24px]">
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next track"
                className="text-on-surface hover:text-primary transition-all cursor-pointer p-1"
              >
                <span className="material-symbols-outlined text-[24px]">skip_next</span>
              </button>
              <button
                type="button"
                onClick={onToggleRepeat}
                aria-label="Toggle repeat"
                className={`hidden xs:flex p-1.5 rounded-full transition-all cursor-pointer ${
                  repeat ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">repeat</span>
              </button>
            </div>

            {/* Volume */}
            <div className="hidden sm:flex items-center gap-2.5 w-1/3 justify-end text-on-surface-variant">
              <button
                type="button"
                onClick={() => onVolumeChange(volume > 0 ? 0 : 0.7)}
                aria-label={volume === 0 ? 'Unmute' : 'Mute'}
                className="hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {volume === 0 ? 'volume_off' : volume < 0.5 ? 'volume_down' : 'volume_up'}
                </span>
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                aria-label="Volume"
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="w-24 accent-primary cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Manage Connected Platforms Modal */}
      {manageOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setManageOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Manage connected music platforms"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container border border-outline-variant/50 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-on-surface">Connected Platforms</h3>
              <button
                type="button"
                onClick={() => setManageOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-xs text-on-surface-variant">
              Toggle your linked study music catalogs. Built-in ambient soundscapes play locally in your browser.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-tertiary">radio</span>
                  <div>
                    <p className="text-sm font-medium text-on-surface">Spotify</p>
                    <p className="text-xs text-on-surface-variant">Focus &amp; Lofi playlists</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePlatformConnection('spotify')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    profile.spotifyConnected
                      ? 'bg-tertiary-container/30 text-tertiary'
                      : 'bg-surface-variant text-on-surface'
                  }`}
                >
                  {profile.spotifyConnected ? 'Connected' : 'Connect'}
                </button>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary">queue_music</span>
                  <div>
                    <p className="text-sm font-medium text-on-surface">Apple Music</p>
                    <p className="text-xs text-on-surface-variant">Ambient &amp; Classical</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePlatformConnection('apple')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    profile.appleMusicConnected
                      ? 'bg-tertiary-container/30 text-tertiary'
                      : 'bg-surface-variant text-on-surface'
                  }`}
                >
                  {profile.appleMusicConnected ? 'Connected' : 'Connect'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
