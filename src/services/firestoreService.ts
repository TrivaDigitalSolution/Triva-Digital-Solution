import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PREVIEW_CHANNELS, PREVIEW_PROFILE, PREVIEW_VIDEOS } from '../data/seedData';
import type { ChannelItem, CreatorProfile, UploadPackage, VideoItem } from '../types';

function toIsoString(value: unknown): string | undefined {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return undefined;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export async function fetchPublicShowcase(): Promise<{
  profile: CreatorProfile | null;
  channels: ChannelItem[];
  videos: VideoItem[];
}> {
  try {
    const profileSnap = await getDocs(
      query(collection(db, 'profiles'), where('isPublic', '==', true), limit(1)),
    );
    const channelSnap = await getDocs(
      query(collection(db, 'channels'), where('isPublic', '==', true), limit(30)),
    );
    const videoSnap = await getDocs(
      query(collection(db, 'videos'), where('isPublic', '==', true), limit(20)),
    );

    const profile = profileSnap.empty
      ? null
      : ({
          ...(profileSnap.docs[0].data() as Omit<CreatorProfile, 'updatedAt'>),
          updatedAt: toIsoString(profileSnap.docs[0].data().updatedAt),
        } as CreatorProfile);

    const channels: ChannelItem[] = channelSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<ChannelItem, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const videos: VideoItem[] = videoSnap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<VideoItem, 'id' | 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    return { profile, channels, videos };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'profiles|channels|videos');
  }
}

export async function fetchOwnerWorkspace(ownerId: string): Promise<{
  profile: CreatorProfile | null;
  channels: ChannelItem[];
  videos: VideoItem[];
  uploads: UploadPackage[];
}> {
  try {
    const [profileDoc, channelSnap, videoSnap, uploadSnap] = await Promise.all([
      getDoc(doc(db, 'profiles', ownerId)),
      getDocs(query(collection(db, 'channels'), where('ownerId', '==', ownerId), limit(40))),
      getDocs(query(collection(db, 'videos'), where('ownerId', '==', ownerId), limit(30))),
      getDocs(query(collection(db, 'uploads'), where('ownerId', '==', ownerId), limit(50))),
    ]);

    const profile = profileDoc.exists()
      ? ({
          ...(profileDoc.data() as Omit<CreatorProfile, 'updatedAt'>),
          updatedAt: toIsoString(profileDoc.data().updatedAt),
        } as CreatorProfile)
      : null;

    const channels: ChannelItem[] = channelSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<ChannelItem, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const videos: VideoItem[] = videoSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<VideoItem, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));

    const uploads: UploadPackage[] = uploadSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<UploadPackage, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));

    return { profile, channels, videos, uploads };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `workspace/${ownerId}`);
  }
}

export async function saveProfile(ownerId: string, profile: Omit<CreatorProfile, 'ownerId' | 'updatedAt'>) {
  const path = `profiles/${ownerId}`;
  try {
    await setDoc(doc(db, 'profiles', ownerId), {
      ownerId,
      brandName: profile.brandName.trim().slice(0, 80) || 'TrivaCloud Hub',
      tagline: profile.tagline.trim().slice(0, 120),
      headline: profile.headline.trim().slice(0, 140) || 'Pusat Situs, Sosial Media & YouTube',
      subheadline: profile.subheadline.trim().slice(0, 360),
      aboutText: profile.aboutText.trim().slice(0, 1200),
      heroImage: profile.heroImage.trim().slice(0, 500),
      youtubeChannelUrl: profile.youtubeChannelUrl.trim().slice(0, 300),
      youtubeHandle: profile.youtubeHandle.trim().slice(0, 80),
      primarySiteUrl: profile.primarySiteUrl.trim().slice(0, 300),
      subscriberLabel: profile.subscriberLabel.trim().slice(0, 40),
      isPublic: Boolean(profile.isPublic),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createChannel(
  ownerId: string,
  payload: Omit<ChannelItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = makeDocId('ch');
  try {
    await setDoc(doc(db, 'channels', id), {
      ownerId,
      name: payload.name.trim().slice(0, 80),
      type: payload.type,
      handle: payload.handle.trim().slice(0, 100),
      url: payload.url.trim().slice(0, 300),
      description: payload.description.trim().slice(0, 240),
      audienceLabel: payload.audienceLabel.trim().slice(0, 40),
      isActive: Boolean(payload.isActive),
      isFeatured: Boolean(payload.isFeatured),
      isPublic: Boolean(payload.isPublic),
      sortOrder: Math.max(0, Math.min(1000, Math.round(payload.sortOrder))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `channels/${id}`);
  }
}

export async function updateChannel(
  channelId: string,
  payload: Omit<ChannelItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
) {
  try {
    await updateDoc(doc(db, 'channels', channelId), {
      name: payload.name.trim().slice(0, 80),
      type: payload.type,
      handle: payload.handle.trim().slice(0, 100),
      url: payload.url.trim().slice(0, 300),
      description: payload.description.trim().slice(0, 240),
      audienceLabel: payload.audienceLabel.trim().slice(0, 40),
      isActive: Boolean(payload.isActive),
      isFeatured: Boolean(payload.isFeatured),
      isPublic: Boolean(payload.isPublic),
      sortOrder: Math.max(0, Math.min(1000, Math.round(payload.sortOrder))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `channels/${channelId}`);
  }
}

export async function deleteChannel(channelId: string) {
  try {
    await deleteDoc(doc(db, 'channels', channelId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `channels/${channelId}`);
  }
}

export async function createVideo(
  ownerId: string,
  payload: Omit<VideoItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = makeDocId('vid');
  try {
    await setDoc(doc(db, 'videos', id), {
      ownerId,
      title: payload.title.trim().slice(0, 120),
      youtubeUrl: payload.youtubeUrl.trim().slice(0, 300),
      youtubeId: payload.youtubeId.trim().slice(0, 32),
      thumbnailUrl: payload.thumbnailUrl.trim().slice(0, 500),
      duration: payload.duration.trim().slice(0, 20),
      viewsLabel: payload.viewsLabel.trim().slice(0, 40),
      summary: payload.summary.trim().slice(0, 300),
      publishedLabel: payload.publishedLabel.trim().slice(0, 40),
      isFeatured: Boolean(payload.isFeatured),
      isPublic: Boolean(payload.isPublic),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `videos/${id}`);
  }
}

export async function updateVideo(
  videoId: string,
  payload: Omit<VideoItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
) {
  try {
    await updateDoc(doc(db, 'videos', videoId), {
      title: payload.title.trim().slice(0, 120),
      youtubeUrl: payload.youtubeUrl.trim().slice(0, 300),
      youtubeId: payload.youtubeId.trim().slice(0, 32),
      thumbnailUrl: payload.thumbnailUrl.trim().slice(0, 500),
      duration: payload.duration.trim().slice(0, 20),
      viewsLabel: payload.viewsLabel.trim().slice(0, 40),
      summary: payload.summary.trim().slice(0, 300),
      publishedLabel: payload.publishedLabel.trim().slice(0, 40),
      isFeatured: Boolean(payload.isFeatured),
      isPublic: Boolean(payload.isPublic),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `videos/${videoId}`);
  }
}

export async function deleteVideo(videoId: string) {
  try {
    await deleteDoc(doc(db, 'videos', videoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `videos/${videoId}`);
  }
}

export async function createUploadPackage(
  ownerId: string,
  payload: Omit<UploadPackage, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = makeDocId('up');
  try {
    await setDoc(doc(db, 'uploads', id), {
      ownerId,
      title: payload.title.trim().slice(0, 120),
      baseCaption: payload.baseCaption.trim().slice(0, 2200),
      hashtags: payload.hashtags.trim().slice(0, 300),
      mediaType: payload.mediaType,
      mediaLink: payload.mediaLink.trim().slice(0, 400),
      mediaFileName: payload.mediaFileName.trim().slice(0, 160),
      captionYoutube: payload.captionYoutube.trim().slice(0, 3000),
      captionShort: payload.captionShort.trim().slice(0, 1500),
      captionThread: payload.captionThread.trim().slice(0, 300),
      captionWeb: payload.captionWeb.trim().slice(0, 2500),
      targetChannelIds: payload.targetChannelIds.slice(0, 20),
      publishedChannelIds: payload.publishedChannelIds.slice(0, 20),
      status: payload.status,
      scheduledFor: payload.scheduledFor.trim().slice(0, 40),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `uploads/${id}`);
  }
}

export async function updateUploadContent(
  uploadId: string,
  payload: Omit<UploadPackage, 'id' | 'ownerId' | 'publishedChannelIds' | 'createdAt' | 'updatedAt'>,
) {
  try {
    await updateDoc(doc(db, 'uploads', uploadId), {
      title: payload.title.trim().slice(0, 120),
      baseCaption: payload.baseCaption.trim().slice(0, 2200),
      hashtags: payload.hashtags.trim().slice(0, 300),
      mediaType: payload.mediaType,
      mediaLink: payload.mediaLink.trim().slice(0, 400),
      mediaFileName: payload.mediaFileName.trim().slice(0, 160),
      captionYoutube: payload.captionYoutube.trim().slice(0, 3000),
      captionShort: payload.captionShort.trim().slice(0, 1500),
      captionThread: payload.captionThread.trim().slice(0, 300),
      captionWeb: payload.captionWeb.trim().slice(0, 2500),
      targetChannelIds: payload.targetChannelIds.slice(0, 20),
      scheduledFor: payload.scheduledFor.trim().slice(0, 40),
      status: payload.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `uploads/${uploadId}`);
  }
}

export async function updateUploadProgress(
  uploadId: string,
  publishedChannelIds: string[],
  status: UploadPackage['status'],
) {
  try {
    await updateDoc(doc(db, 'uploads', uploadId), {
      publishedChannelIds: publishedChannelIds.slice(0, 20),
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `uploads/${uploadId}`);
  }
}

export async function deleteUploadPackage(uploadId: string) {
  try {
    await deleteDoc(doc(db, 'uploads', uploadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `uploads/${uploadId}`);
  }
}

/** Explicit user-triggered starter seed (<= 10 docs total). */
export async function seedStarterWorkspace(ownerId: string) {
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'profiles', ownerId), {
      ...PREVIEW_PROFILE,
      ownerId,
      updatedAt: serverTimestamp(),
    });

    PREVIEW_CHANNELS.slice(0, 6).forEach((ch) => {
      const id = `${ch.id}-${ownerId.slice(0, 6)}`;
      batch.set(doc(db, 'channels', id), {
        ownerId,
        name: ch.name,
        type: ch.type,
        handle: ch.handle,
        url: ch.url,
        description: ch.description,
        audienceLabel: ch.audienceLabel,
        isActive: ch.isActive,
        isFeatured: ch.isFeatured,
        isPublic: ch.isPublic,
        sortOrder: ch.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    PREVIEW_VIDEOS.slice(0, 3).forEach((vid) => {
      const id = `${vid.id}-${ownerId.slice(0, 6)}`;
      batch.set(doc(db, 'videos', id), {
        ownerId,
        title: vid.title,
        youtubeUrl: vid.youtubeUrl,
        youtubeId: vid.youtubeId,
        thumbnailUrl: vid.thumbnailUrl,
        duration: vid.duration,
        viewsLabel: vid.viewsLabel,
        summary: vid.summary,
        publishedLabel: vid.publishedLabel,
        isFeatured: vid.isFeatured,
        isPublic: vid.isPublic,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `seed/${ownerId}`);
  }
}
