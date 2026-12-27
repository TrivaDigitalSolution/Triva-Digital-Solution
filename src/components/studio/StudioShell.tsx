import { lazy, Suspense, useState } from 'react';
import {
  ArrowLeft,
  Globe,
  ListChecks,
  LogOut,
  Play,
  Settings,
  UploadCloud,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  ChannelItem,
  CreatorProfile,
  StudioTab,
  UploadPackage,
  VideoItem,
} from '../../types';
const ChannelsManager = lazy(() =>
  import('./ChannelsManager').then((module) => ({ default: module.ChannelsManager })),
);
const ProfileEditor = lazy(() =>
  import('./ProfileEditor').then((module) => ({ default: module.ProfileEditor })),
);
const UploadComposer = lazy(() =>
  import('./UploadComposer').then((module) => ({ default: module.UploadComposer })),
);
const UploadQueue = lazy(() =>
  import('./UploadQueue').then((module) => ({ default: module.UploadQueue })),
);
const VideosManager = lazy(() =>
  import('./VideosManager').then((module) => ({ default: module.VideosManager })),
);

interface StudioShellProps {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  isWorkspaceEmpty: boolean;
  isSeeding: boolean;
  profile: CreatorProfile;
  channels: ChannelItem[];
  videos: VideoItem[];
  uploads: UploadPackage[];
  onSignIn: () => void;
  onSignOut: () => void;
  onSeedStarter: () => void;
  onBackToPublic: () => void;
  onSaveProfile: (payload: Omit<CreatorProfile, 'ownerId' | 'updatedAt'>) => Promise<void>;
  onCreateChannel: (
    payload: Omit<ChannelItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateChannel: (
    id: string,
    payload: Omit<ChannelItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDeleteChannel: (id: string) => Promise<void>;
  onCreateVideo: (
    payload: Omit<VideoItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateVideo: (
    id: string,
    payload: Omit<VideoItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDeleteVideo: (id: string) => Promise<void>;
  onSaveUpload: (
    payload: Omit<UploadPackage, 'id' | 'ownerId' | 'publishedChannelIds' | 'createdAt' | 'updatedAt'>,
    editingId?: string,
  ) => Promise<void>;
  onDeleteUpload: (id: string) => Promise<void>;
  onToggleChannelPublished: (upload: UploadPackage, channelId: string) => Promise<void>;
}

const NAV_ITEMS: { id: StudioTab; label: string; icon: typeof UploadCloud }[] = [
  { id: 'composer', label: 'Upload Baru', icon: UploadCloud },
  { id: 'queue', label: 'Antrean Upload', icon: ListChecks },
  { id: 'channels', label: 'Situs & Kanal', icon: Globe },
  { id: 'videos', label: 'Video YouTube', icon: Play },
  { id: 'profile', label: 'Profil Publik', icon: Settings },
];

export function StudioShell({
  user,
  authReady,
  isSigningIn,
  authError,
  isWorkspaceEmpty,
  isSeeding,
  profile,
  channels,
  videos,
  uploads,
  onSignIn,
  onSignOut,
  onSeedStarter,
  onBackToPublic,
  onSaveProfile,
  onCreateChannel,
  onUpdateChannel,
  onDeleteChannel,
  onCreateVideo,
  onUpdateVideo,
  onDeleteVideo,
  onSaveUpload,
  onDeleteUpload,
  onToggleChannelPublished,
}: StudioShellProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('composer');
  const [editingUpload, setEditingUpload] = useState<UploadPackage | null>(null);

  const handleEditUpload = (upload: UploadPackage) => {
    setEditingUpload(upload);
    setActiveTab('composer');
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBFBF8] text-sm text-[#475569]">
        Memuat studio...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FBFBF8] px-6 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E6E1] bg-white p-8">
          <button
            type="button"
            onClick={onBackToPublic}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F1A17]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke halaman publik</span>
          </button>

          <h1 className="font-display mt-6 text-2xl font-bold tracking-tight text-[#0F1A17]">
            Masuk ke Studio Multi-Upload
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
            Masuk dengan akun Google Anda untuk menyimpan seluruh daftar situs, video YouTube, dan antrean upload secara aman ke database pribadi.
          </p>

          {authError ? (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {authError}
            </div>
          ) : null}

          <button
            type="button"
            disabled={isSigningIn}
            onClick={onSignIn}
            className="mt-6 w-full rounded-lg bg-[#0F6B54] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#0B5442] disabled:opacity-60 whitespace-nowrap"
          >
            {isSigningIn ? 'Menghubungkan...' : 'Masuk dengan Google'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FBFBF8] lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E2E6E1] bg-white px-4 py-5 lg:flex">
        <div>
          <button
            type="button"
            onClick={onBackToPublic}
            className="font-display block w-full px-3 text-left text-lg font-bold tracking-tight text-[#0F1A17] truncate"
          >
            {profile.brandName}
          </button>

          <nav aria-label="Menu studio" className="mt-7 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0F6B54]/10 text-[#0B5442]'
                      : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F1A17]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'queue' && uploads.length > 0 ? (
                    <span className="ml-auto font-mono text-xs tabular-nums text-[#64748B]">
                      {uploads.length}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#E2E6E1] pt-4">
          <div className="px-3">
            <div className="truncate text-xs font-medium text-[#0F1A17]">
              {user.displayName || 'Akun Kreator'}
            </div>
            <div className="truncate text-[11px] text-[#64748B]">{user.email}</div>
          </div>

          <button
            type="button"
            onClick={onBackToPublic}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lihat Halaman Publik</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#64748B] hover:bg-red-50 hover:text-red-700 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar & Tabs */}
      <div className="border-b border-[#E2E6E1] bg-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="font-display text-base font-bold tracking-tight text-[#0F1A17] truncate">
            {profile.brandName}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToPublic}
              className="rounded-lg border border-[#E2E6E1] px-3 py-1.5 text-xs font-medium text-[#334155] whitespace-nowrap shrink-0"
            >
              Publik
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-lg p-1.5 text-[#64748B] hover:text-red-700"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto px-4 pb-2.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                  isActive ? 'bg-[#0F6B54] text-white' : 'bg-[#F1F5F9] text-[#475569]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-[1120px]">
          {isWorkspaceEmpty ? (
            <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#CBD5E1] bg-white p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F1A17]">
                  Mulai lebih cepat dengan data contoh
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Muat kanal resmi Anda (YouTube @TrivaDigitalSolution, Instagram, Facebook @TrivaDigitalSolusi, Trivacloud &amp; Trivapost) beserta 3 showcase musik &amp; animasi islami.
                </p>
              </div>
              <button
                type="button"
                disabled={isSeeding}
                onClick={onSeedStarter}
                className="rounded-lg bg-[#0F1A17] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E293B] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isSeeding ? 'Menyiapkan...' : 'Isi Data Awal'}
              </button>
            </div>
          ) : null}

          <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500" role="status">Memuat modul studio...</div>}>
          {activeTab === 'composer' ? (
            <UploadComposer
              channels={channels}
              youtubeHandle={profile.youtubeHandle}
              editingUpload={editingUpload}
              onCancelEdit={() => setEditingUpload(null)}
              onSave={async (payload, editingId) => {
                await onSaveUpload(payload, editingId);
                setEditingUpload(null);
                setActiveTab('queue');
              }}
            />
          ) : null}

          {activeTab === 'queue' ? (
            <UploadQueue
              uploads={uploads}
              channels={channels}
              onEdit={handleEditUpload}
              onDelete={onDeleteUpload}
              onToggleChannelPublished={onToggleChannelPublished}
              onOpenComposer={() => {
                setEditingUpload(null);
                setActiveTab('composer');
              }}
            />
          ) : null}

          {activeTab === 'channels' ? (
            <ChannelsManager
              channels={channels}
              onCreate={onCreateChannel}
              onUpdate={onUpdateChannel}
              onDelete={onDeleteChannel}
            />
          ) : null}

          {activeTab === 'videos' ? (
            <VideosManager
              videos={videos}
              onCreate={onCreateVideo}
              onUpdate={onUpdateVideo}
              onDelete={onDeleteVideo}
            />
          ) : null}

          {activeTab === 'profile' ? (
            <ProfileEditor profile={profile} onSave={onSaveProfile} />
          ) : null}
          </Suspense>
        </div>
      </main>
    </div>
  );
}
