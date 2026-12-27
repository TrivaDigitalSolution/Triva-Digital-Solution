import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicHub } from './components/PublicHub';
import { PREVIEW_CHANNELS, PREVIEW_PROFILE, PREVIEW_VIDEOS } from './data/seedData';
import { auth, googleProvider } from './firebase';
import {
  createChannel,
  createUploadPackage,
  createVideo,
  deleteChannel,
  deleteUploadPackage,
  deleteVideo,
  fetchOwnerWorkspace,
  fetchPublicShowcase,
  saveProfile,
  seedStarterWorkspace,
  updateChannel,
  updateUploadContent,
  updateUploadProgress,
  updateVideo,
} from './services/firestoreService';
import type { ChannelItem, CreatorProfile, UploadPackage, VideoItem } from './types';

const StudioShell = lazy(() =>
  import('./components/studio/StudioShell').then((module) => ({ default: module.StudioShell })),
);

function AppContent() {
  const [view, setView] = useState<'public' | 'studio'>('public');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Public showcase state (defaults gracefully to crisp preview data)
  const [publicProfile, setPublicProfile] = useState<CreatorProfile>(PREVIEW_PROFILE);
  const [publicChannels, setPublicChannels] = useState<ChannelItem[]>(PREVIEW_CHANNELS);
  const [publicVideos, setPublicVideos] = useState<VideoItem[]>(PREVIEW_VIDEOS);

  // Signed-in owner workspace state
  const [ownerProfile, setOwnerProfile] = useState<CreatorProfile | null>(null);
  const [ownerChannels, setOwnerChannels] = useState<ChannelItem[]>([]);
  const [ownerVideos, setOwnerVideos] = useState<VideoItem[]>([]);
  const [ownerUploads, setOwnerUploads] = useState<UploadPackage[]>([]);
  const [workspaceLoaded, setWorkspaceLoaded] = useState(false);

  const loadPublic = useCallback(async () => {
    try {
      const data = await fetchPublicShowcase();
      if (data.profile) setPublicProfile(data.profile);
      if (data.channels.length > 0) setPublicChannels(data.channels);
      if (data.videos.length > 0) setPublicVideos(data.videos);
    } catch {
      // Keep crisp preview data when public collections are empty or offline
    }
  }, []);

  const loadWorkspace = useCallback(async (uid: string) => {
    try {
      const data = await fetchOwnerWorkspace(uid);
      setOwnerProfile(data.profile);
      setOwnerChannels(data.channels);
      setOwnerVideos(data.videos);
      setOwnerUploads(data.uploads);
      setWorkspaceLoaded(true);
    } catch {
      setWorkspaceLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadPublic();
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void loadWorkspace(nextUser.uid);
      } else {
        setOwnerProfile(null);
        setOwnerChannels([]);
        setOwnerVideos([]);
        setOwnerUploads([]);
        setWorkspaceLoaded(false);
      }
    });
    return unsubscribe;
  }, [loadPublic, loadWorkspace]);

  const handleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Gagal masuk dengan Google. Silakan coba lagi atau periksa popup browser.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setView('public');
  };

  const handleSeedStarter = async () => {
    if (!user) return;
    setIsSeeding(true);
    try {
      await seedStarterWorkspace(user.uid);
      await loadWorkspace(user.uid);
      await loadPublic();
    } finally {
      setIsSeeding(false);
    }
  };

  const activeDisplayProfile = user && ownerProfile ? ownerProfile : publicProfile;
  const activeDisplayChannels = user && ownerChannels.length > 0 ? ownerChannels : publicChannels;
  const activeDisplayVideos = user && ownerVideos.length > 0 ? ownerVideos : publicVideos;

  const isWorkspaceEmpty =
    Boolean(user) &&
    workspaceLoaded &&
    !ownerProfile &&
    ownerChannels.length === 0 &&
    ownerVideos.length === 0;

  if (view === 'studio') {
    return (
      <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-slate-500" role="status">Memuat studio...</div>}>
      <StudioShell
        user={user}
        authReady={authReady}
        isSigningIn={isSigningIn}
        authError={authError}
        isWorkspaceEmpty={isWorkspaceEmpty}
        isSeeding={isSeeding}
        profile={ownerProfile ?? { ...PREVIEW_PROFILE, ownerId: user?.uid ?? 'preview' }}
        channels={ownerChannels}
        videos={ownerVideos}
        uploads={ownerUploads}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSeedStarter={handleSeedStarter}
        onBackToPublic={() => {
          void loadPublic();
          setView('public');
        }}
        onSaveProfile={async (payload) => {
          if (!user) return;
          await saveProfile(user.uid, payload);
          await loadWorkspace(user.uid);
          await loadPublic();
        }}
        onCreateChannel={async (payload) => {
          if (!user) return;
          await createChannel(user.uid, payload);
          await loadWorkspace(user.uid);
          await loadPublic();
        }}
        onUpdateChannel={async (id, payload) => {
          if (!user) return;
          await updateChannel(id, payload);
          await loadWorkspace(user.uid);
          await loadPublic();
        }}
        onDeleteChannel={async (id) => {
          if (!user) return;
          await deleteChannel(id);
          await loadWorkspace(user.uid);
          await loadPublic();
        }}
        onCreateVideo={async (payload) => {
          if (!user) return;
          await createVideo(user.uid, payload);
          await loadWorkspace(user.uid);
          await loadPublic();
        }}
        onUpdateVideo={async (id, payload) => {
          if (!user) return;
          await updateVideo(id, payload);
          await loadWorkspace(user.uid);
          await loadPublic();
        }}
        onDeleteVideo={async (id) => {
          if (!user) return;
          await deleteVideo(id);
          await loadWorkspace(user.uid);
          await loadPublic();
        }}
        onSaveUpload={async (payload, editingId) => {
          if (!user) return;
          if (editingId) {
            await updateUploadContent(editingId, payload);
          } else {
            await createUploadPackage(user.uid, {
              ...payload,
              publishedChannelIds: payload.status === 'published' ? payload.targetChannelIds : [],
            });
          }
          await loadWorkspace(user.uid);
        }}
        onDeleteUpload={async (id) => {
          if (!user) return;
          await deleteUploadPackage(id);
          await loadWorkspace(user.uid);
        }}
        onToggleChannelPublished={async (upload, channelId) => {
          if (!user) return;
          const exists = upload.publishedChannelIds.includes(channelId);
          const nextPublished = exists
            ? upload.publishedChannelIds.filter((id) => id !== channelId)
            : [...upload.publishedChannelIds, channelId];
          const allDone =
            upload.targetChannelIds.length > 0 &&
            upload.targetChannelIds.every((id) => nextPublished.includes(id));
          const nextStatus: UploadPackage['status'] = allDone
            ? 'published'
            : upload.scheduledFor
              ? 'scheduled'
              : 'draft';
          await updateUploadProgress(upload.id, nextPublished, nextStatus);
          await loadWorkspace(user.uid);
        }}
      />
      </Suspense>
    );
  }

  return (
    <PublicHub
      profile={activeDisplayProfile}
      channels={activeDisplayChannels}
      videos={activeDisplayVideos}
      isSignedIn={Boolean(user)}
      onOpenStudio={() => setView('studio')}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
