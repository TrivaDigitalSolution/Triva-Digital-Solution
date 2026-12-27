import type { ChannelItem, ChannelType, CreatorProfile, UploadPackage, VideoItem } from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/triva_islamic_hero_1798347068701.jpg';
export const THUMB_SHOLAWAT = '/src/assets/images/triva_yt_sholawat_1798347069430.jpg';
export const THUMB_ANIMASI = '/src/assets/images/triva_yt_animasi_1798347069456.jpg';
export const THUMB_LOFI = '/src/assets/images/triva_yt_lofi_1798347070785.jpg';

export const CHANNEL_TYPE_LABELS: Record<ChannelType, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  x: 'X / Twitter',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  website: 'Website',
  blog: 'Blog',
};

export const PREVIEW_PROFILE: CreatorProfile = {
  ownerId: 'preview',
  brandName: 'Triva Digital Solution',
  tagline: 'Musik & Animasi Islami · Ekosistem Digital',
  headline: 'Menghadirkan musik, animasi islami, dan layanan digital dari satu rumah',
  subheadline:
    'Kunjungi channel YouTube @TrivaDigitalSolution untuk sholawat, lofi religi, dan animasi islami—serta kelola 1 kali upload untuk dibagikan ke YouTube, Instagram, Facebook, dan seluruh situs resmi.',
  aboutText:
    'PT Triva Digital Solution menaungi dua sayap utama: karya kreatif islami berupa musik religi, sholawat, lofi penyejuk hati, dan animasi edukatif di YouTube, Instagram, dan Facebook—serta layanan infrastruktur digital melalui Trivacloud dan email bisnis Trivapost.',
  heroImage: HERO_IMAGE_PATH,
  youtubeChannelUrl: 'https://www.youtube.com/@TrivaDigitalSolution',
  youtubeHandle: '@TrivaDigitalSolution',
  primarySiteUrl: 'https://billing.trivacloud.com',
  subscriberLabel: 'Sholawat · Musik Religi · Animasi Islami',
  isPublic: true,
};

export const PREVIEW_CHANNELS: ChannelItem[] = [
  {
    id: 'ch-youtube',
    ownerId: 'preview',
    name: 'YouTube Resmi',
    type: 'youtube',
    handle: '@TrivaDigitalSolution',
    url: 'https://www.youtube.com/@TrivaDigitalSolution',
    description: 'Channel utama musik & animasi islami, sholawat akustik, lofi religi, dan tayangan penuh.',
    audienceLabel: 'Kanal utama',
    isActive: true,
    isFeatured: true,
    isPublic: true,
    sortOrder: 1,
  },
  {
    id: 'ch-instagram',
    ownerId: 'preview',
    name: 'Instagram',
    type: 'instagram',
    handle: '@TrivaDigitalSolution',
    url: 'https://www.instagram.com/TrivaDigitalSolution',
    description: 'Reels potongan animasi islami, cuplikan sholawat, kutipan harian, dan info rilis terbaru.',
    audienceLabel: 'Reels & Post',
    isActive: true,
    isFeatured: true,
    isPublic: true,
    sortOrder: 2,
  },
  {
    id: 'ch-facebook',
    ownerId: 'preview',
    name: 'Facebook Page',
    type: 'facebook',
    handle: '@TrivaDigitalSolusi',
    url: 'https://www.facebook.com/TrivaDigitalSolusi',
    description: 'Berbagi video panjang, pengingat kebaikan, dan komunitas pendengar musik islami.',
    audienceLabel: 'Komunitas',
    isActive: true,
    isFeatured: true,
    isPublic: true,
    sortOrder: 3,
  },
  {
    id: 'ch-trivacloud',
    ownerId: 'preview',
    name: 'Trivacloud',
    type: 'website',
    handle: 'billing.trivacloud.com',
    url: 'https://billing.trivacloud.com',
    description: 'Layanan VPS KVM NVMe, NAT VPS ekonomis, dan bot hosting Discord & Telegram.',
    audienceLabel: 'Cloud & VPS',
    isActive: true,
    isFeatured: true,
    isPublic: true,
    sortOrder: 4,
  },
  {
    id: 'ch-trivapost',
    ownerId: 'preview',
    name: 'Trivapost',
    type: 'website',
    handle: 'trivapost.com',
    url: 'https://trivapost.com',
    description: 'Email bisnis domain sendiri dengan 2FA, perlindungan spam, dan email transaksional.',
    audienceLabel: 'Email Bisnis',
    isActive: true,
    isFeatured: true,
    isPublic: true,
    sortOrder: 5,
  },
];

export const PREVIEW_VIDEOS: VideoItem[] = [
  {
    id: 'vid-sholawat',
    ownerId: 'preview',
    title: 'Kompilasi Sholawat & Musik Religi Akustik Penyejuk Hati',
    youtubeUrl: 'https://www.youtube.com/@TrivaDigitalSolution',
    youtubeId: '',
    thumbnailUrl: THUMB_SHOLAWAT,
    duration: 'Musik Religi',
    viewsLabel: 'Sholawat & Akustik',
    summary:
      'Alunan sholawat dan aransemen religi yang tenang untuk menemani waktu santai, bekerja, maupun beristirahat bersama keluarga.',
    publishedLabel: '@TrivaDigitalSolution',
    isFeatured: true,
    isPublic: true,
  },
  {
    id: 'vid-animasi',
    ownerId: 'preview',
    title: 'Seri Animasi Islami — Visual Hangat & Pesan Kebaikan',
    youtubeUrl: 'https://www.youtube.com/@TrivaDigitalSolution',
    youtubeId: '',
    thumbnailUrl: THUMB_ANIMASI,
    duration: 'Animasi',
    viewsLabel: 'Animasi Islami',
    summary:
      'Karya animasi bernuansa islami yang dirancang ramah keluarga dengan pesan akhlak dan ketenangan batin.',
    publishedLabel: '@TrivaDigitalSolution',
    isFeatured: false,
    isPublic: true,
  },
  {
    id: 'vid-lofi',
    ownerId: 'preview',
    title: 'Lofi Islami & Musik Latar Santai untuk Fokus Malam Hari',
    youtubeUrl: 'https://www.youtube.com/@TrivaDigitalSolution',
    youtubeId: '',
    thumbnailUrl: THUMB_LOFI,
    duration: 'Lofi Santai',
    viewsLabel: 'Lofi & Relaksasi',
    summary:
      'Nuansa musik lembut dan tenang untuk menemani belajar, membaca, atau bekerja dari rumah tanpa gangguan.',
    publishedLabel: '@TrivaDigitalSolution',
    isFeatured: false,
    isPublic: true,
  },
];

export function extractYouTubeId(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      return parsed.pathname.slice(1).split('/')[0].slice(0, 32);
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return v.slice(0, 32);
      const segments = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = segments.findIndex((s) => s === 'embed' || s === 'shorts' || s === 'live');
      if (embedIdx !== -1 && segments[embedIdx + 1]) {
        return segments[embedIdx + 1].slice(0, 32);
      }
    }
  } catch {
    return '';
  }
  return '';
}

export function generateAdaptedCaptions(input: {
  title: string;
  baseCaption: string;
  hashtags: string;
  mediaLink: string;
  youtubeHandle?: string;
}) {
  const cleanTitle = input.title.trim();
  const cleanBase = input.baseCaption.trim();
  const cleanTags = input.hashtags.trim();
  const cleanLink = input.mediaLink.trim();
  const handle = input.youtubeHandle?.trim() || '@TrivaDigitalSolution';

  const youtubeParts = [
    cleanTitle,
    '',
    cleanBase,
    cleanLink ? `\nTautan terkait: ${cleanLink}` : '',
    `\nDukung terus karya musik & animasi islami dengan Subscribe ke YouTube ${handle}, ikuti Instagram @TrivaDigitalSolution, dan Facebook @TrivaDigitalSolusi.`,
    `\nLayanan digital resmi: https://billing.trivacloud.com · Email bisnis: https://trivapost.com`,
    cleanTags ? `\n${cleanTags}` : '',
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .trim()
    .slice(0, 3000);

  const shortParts = [
    cleanTitle ? `${cleanTitle}\n` : '',
    cleanBase.length > 420 ? `${cleanBase.slice(0, 417)}...` : cleanBase,
    cleanLink
      ? `\nTonton selengkapnya: ${cleanLink}`
      : `\nTonton versi lengkap di YouTube ${handle} (cek tautan di bio).`,
    `\nIG: @TrivaDigitalSolution · FB: @TrivaDigitalSolusi`,
    cleanTags ? `\n\n${cleanTags}` : '',
  ]
    .join('')
    .trim()
    .slice(0, 1500);

  const threadTagSnippet = cleanTags ? ` ${cleanTags.split(/\s+/).slice(0, 2).join(' ')}` : '';
  const linkSnippet = cleanLink ? ` ${cleanLink}` : '';
  const reserved = linkSnippet.length + threadTagSnippet.length + (cleanTitle ? cleanTitle.length + 3 : 0);
  const availableBody = Math.max(0, 280 - reserved);
  const bodySnippet =
    cleanBase.length > availableBody && availableBody > 3
      ? `${cleanBase.slice(0, availableBody - 3).trimEnd()}...`
      : availableBody <= 3
        ? ''
        : cleanBase;
  const threadRaw = `${cleanTitle ? `${cleanTitle} — ` : ''}${bodySnippet}${linkSnippet}${threadTagSnippet}`.trim();
  const captionThread = threadRaw.slice(0, 280);

  const captionWeb = [
    cleanTitle ? `# ${cleanTitle}\n` : '',
    cleanBase,
    cleanLink ? `\n\nTonton / akses tautan lengkap: ${cleanLink}` : '',
    `\nDipublikasikan oleh Triva Digital Solution (${handle}).`,
  ]
    .join('')
    .trim()
    .slice(0, 2500);

  return {
    captionYoutube: youtubeParts,
    captionShort: shortParts,
    captionThread,
    captionWeb,
  };
}

export function exportUploadsAsCsv(uploads: UploadPackage[], channels: ChannelItem[]): string {
  const channelMap = new Map(channels.map((c) => [c.id, c.name]));
  const escapeCsv = (value: string) => `"${(value ?? '').replace(/"/g, '""')}"`;

  const header = [
    'Judul',
    'Status',
    'Tipe Media',
    'Jadwal Tayang',
    'Kanal Tujuan',
    'Kanal Sudah Tayang',
    'Caption YouTube',
    'Caption IG/Facebook/TikTok',
    'Caption X/Threads',
    'Tautan Media',
  ].join(',');

  const rows = uploads.map((item) => {
    const targets = item.targetChannelIds.map((id) => channelMap.get(id) ?? id).join(' | ');
    const published = item.publishedChannelIds.map((id) => channelMap.get(id) ?? id).join(' | ');
    return [
      escapeCsv(item.title),
      escapeCsv(item.status),
      escapeCsv(item.mediaType),
      escapeCsv(item.scheduledFor),
      escapeCsv(targets),
      escapeCsv(published),
      escapeCsv(item.captionYoutube),
      escapeCsv(item.captionShort),
      escapeCsv(item.captionThread),
      escapeCsv(item.mediaLink),
    ].join(',');
  });

  return [header, ...rows].join('\n');
}
