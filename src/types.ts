export type ChannelType =
  | 'youtube'
  | 'instagram'
  | 'tiktok'
  | 'x'
  | 'facebook'
  | 'linkedin'
  | 'website'
  | 'blog';

export type MediaType = 'video' | 'image' | 'article' | 'link';
export type UploadStatus = 'draft' | 'scheduled' | 'published';

export interface CreatorProfile {
  ownerId: string;
  brandName: string;
  tagline: string;
  headline: string;
  subheadline: string;
  aboutText: string;
  heroImage: string;
  youtubeChannelUrl: string;
  youtubeHandle: string;
  primarySiteUrl: string;
  subscriberLabel: string;
  isPublic: boolean;
  updatedAt?: string;
}

export interface ChannelItem {
  id: string;
  ownerId: string;
  name: string;
  type: ChannelType;
  handle: string;
  url: string;
  description: string;
  audienceLabel: string;
  isActive: boolean;
  isFeatured: boolean;
  isPublic: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface VideoItem {
  id: string;
  ownerId: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  thumbnailUrl: string;
  duration: string;
  viewsLabel: string;
  summary: string;
  publishedLabel: string;
  isFeatured: boolean;
  isPublic: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UploadPackage {
  id: string;
  ownerId: string;
  title: string;
  baseCaption: string;
  hashtags: string;
  mediaType: MediaType;
  mediaLink: string;
  mediaFileName: string;
  captionYoutube: string;
  captionShort: string;
  captionThread: string;
  captionWeb: string;
  targetChannelIds: string[];
  publishedChannelIds: string[];
  status: UploadStatus;
  scheduledFor: string;
  createdAt?: string;
  updatedAt?: string;
}

export type StudioTab = 'composer' | 'queue' | 'channels' | 'videos' | 'profile';
