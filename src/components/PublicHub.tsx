import { useMemo, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { CHANNEL_TYPE_LABELS } from '../data/seedData';
import type { ChannelItem, CreatorProfile, VideoItem } from '../types';
import { ChannelIcon } from './ChannelIcon';
import { ResilientImage } from './ResilientImage';
import { VideoModal } from './VideoModal';

interface PublicHubProps {
  profile: CreatorProfile;
  channels: ChannelItem[];
  videos: VideoItem[];
  isSignedIn: boolean;
  onOpenStudio: () => void;
}

type ChannelFilter = 'all' | 'social' | 'web' | 'youtube';

const SOCIAL_TYPES = new Set(['instagram', 'tiktok', 'x', 'facebook', 'linkedin']);
const WEB_TYPES = new Set(['website', 'blog']);

export function PublicHub({
  profile,
  channels,
  videos,
  isSignedIn,
  onOpenStudio,
}: PublicHubProps) {
  const [filter, setFilter] = useState<ChannelFilter>('all');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const activeChannels = useMemo(
    () => channels.filter((c) => c.isActive && c.isPublic),
    [channels],
  );

  const filteredChannels = useMemo(() => {
    if (filter === 'all') return activeChannels;
    if (filter === 'youtube') return activeChannels.filter((c) => c.type === 'youtube');
    if (filter === 'web') return activeChannels.filter((c) => WEB_TYPES.has(c.type));
    return activeChannels.filter((c) => SOCIAL_TYPES.has(c.type));
  }, [activeChannels, filter]);

  const publicVideos = useMemo(() => videos.filter((v) => v.isPublic), [videos]);
  const featuredVideo = publicVideos.find((v) => v.isFeatured) ?? publicVideos[0];
  const secondaryVideos = publicVideos.filter((v) => v.id !== featuredVideo?.id).slice(0, 2);

  const siteCount = activeChannels.filter((c) => WEB_TYPES.has(c.type)).length;
  const socialCount = activeChannels.filter(
    (c) => SOCIAL_TYPES.has(c.type) || c.type === 'youtube',
  ).length;

  return (
    <div className="min-h-screen bg-[#FBFBF8] text-[#0F1A17]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E2E6E1] bg-[#FBFBF8]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#beranda"
            className="font-display text-lg font-bold tracking-tight text-[#0F1A17] whitespace-nowrap shrink-0"
          >
            {profile.brandName}
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 text-sm font-medium text-[#4A5954] md:flex"
          >
            <a
              href="#beranda"
              className="transition-colors hover:text-[#0F1A17] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Beranda
            </a>
            <a
              href="#youtube"
              className="transition-colors hover:text-[#0F1A17] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              YouTube
            </a>
            <a
              href="#kanal"
              className="transition-colors hover:text-[#0F1A17] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Kanal &amp; Situs
            </a>
            <a
              href="#tentang"
              className="transition-colors hover:text-[#0F1A17] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Multi-Upload
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenStudio}
            className="rounded-lg bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B5442] whitespace-nowrap shrink-0"
          >
            {isSignedIn ? 'Buka Studio' : 'Kelola Situs'}
          </button>
        </div>
      </header>

      <main>
        {/* Split-Screen Hero */}
        <section id="beranda" className="mx-auto max-w-[1200px] px-6 pb-16 pt-12 lg:pb-20 lg:pt-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#0F6B54]">
                {profile.tagline}
              </p>

              <h1 className="font-display mt-4 max-w-xl text-[clamp(2.2rem,3.9vw,3.45rem)] font-bold leading-[1.09] tracking-tight text-[#0F1A17]">
                {profile.headline}
              </h1>

              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#4A5954]">
                {profile.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={profile.youtubeChannelUrl || '#youtube'}
                  target={profile.youtubeChannelUrl ? '_blank' : undefined}
                  rel={profile.youtubeChannelUrl ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B54] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#0B5442] whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>YouTube {profile.youtubeHandle}</span>
                </a>

                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9D2CC] bg-white px-5 py-3 text-sm font-medium text-[#0F1A17] transition-colors hover:bg-[#F2F4F0] whitespace-nowrap shrink-0"
                >
                  <span>Studio 1-Upload</span>
                  <ArrowUpRight className="h-4 w-4 text-[#5C6B66]" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#E2E6E1] bg-[#0B1F1B] lg:min-h-[420px]">
                <ResilientImage
                  src={profile.heroImage}
                  alt={`Visual utama ${profile.brandName} — Musik & Animasi Islami`}
                  fallbackTitle={profile.brandName}
                  loading="eager"
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F1B]/80 via-[#0B1F1B]/25 to-transparent p-6">
                  <div className="text-xs font-medium tracking-wide text-[#F4EFE4]">
                    {profile.subscriberLabel}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column summary row below hero split */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-[#E2E6E1] pt-8 md:grid-cols-4">
            <div>
              <div className="font-mono text-2xl font-medium tabular-nums text-[#0F1A17] sm:text-3xl">
                {activeChannels.length}
              </div>
              <div className="mt-1 text-sm text-[#4A5954]">Kanal &amp; situs terhubung</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-medium tabular-nums text-[#0F1A17] sm:text-3xl">
                {publicVideos.length}
              </div>
              <div className="mt-1 text-sm text-[#4A5954]">Kategori konten YouTube</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-medium tabular-nums text-[#0F1A17] sm:text-3xl">
                {socialCount}
              </div>
              <div className="mt-1 text-sm text-[#4A5954]">Sosial media resmi</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-medium tabular-nums text-[#0F1A17] sm:text-3xl">
                {siteCount}
              </div>
              <div className="mt-1 text-sm text-[#4A5954]">Platform web &amp; cloud</div>
            </div>
          </div>
        </section>

        {/* Featured YouTube Showcase */}
        <section id="youtube" className="border-t border-[#E2E6E1] bg-white py-16 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1A17] sm:text-3xl">
                  Musik &amp; Animasi Islami di YouTube
                </h2>
                <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#4A5954] sm:text-base">
                  Nikmati sholawat, musik religi penyejuk hati, lofi santai, dan animasi islami dari channel {profile.youtubeHandle}.
                </p>
              </div>
              <a
                href={profile.youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F6B54] hover:text-[#0B5442] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>Buka channel YouTube</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {publicVideos.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-[#E2E6E1] bg-[#FBFBF8] p-10 text-center">
                <p className="text-sm text-[#4A5954]">
                  Belum ada video YouTube yang ditampilkan. Tambahkan video pertama Anda lewat Studio Multi-Upload.
                </p>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="mt-4 rounded-lg bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B5442] whitespace-nowrap shrink-0"
                >
                  Tambah Video
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {featuredVideo ? (
                  <button
                    type="button"
                    onClick={() => setActiveVideo(featuredVideo)}
                    className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E2E6E1] bg-[#FBFBF8] text-left transition-colors hover:border-[#0F6B54]/40 ${
                      secondaryVideos.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
                    }`}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-[#0B1F1B]">
                      <ResilientImage
                        src={featuredVideo.thumbnailUrl}
                        alt={featuredVideo.title}
                        fallbackTitle={featuredVideo.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0F6B54] text-white">
                            <Play className="h-3.5 w-3.5 translate-x-px fill-current" aria-hidden="true" />
                          </span>
                          <span>Putar &amp; tonton</span>
                        </span>
                        {featuredVideo.duration ? (
                          <span className="font-mono tabular-nums text-[#F4EFE4]">
                            {featuredVideo.duration}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6B66]">
                        <span>{featuredVideo.viewsLabel || 'Unggulan'}</span>
                        {featuredVideo.publishedLabel ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{featuredVideo.publishedLabel}</span>
                          </>
                        ) : null}
                      </div>
                      <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-[#0F1A17] group-hover:text-[#0F6B54]">
                        {featuredVideo.title}
                      </h3>
                      <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#4A5954]">
                        {featuredVideo.summary}
                      </p>
                    </div>
                  </button>
                ) : null}

                {secondaryVideos.length > 0 ? (
                  <div className="flex flex-col gap-6 lg:col-span-5">
                    {secondaryVideos.map((vid) => (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => setActiveVideo(vid)}
                        className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#E2E6E1] bg-[#FBFBF8] text-left transition-colors hover:border-[#0F6B54]/40"
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B1F1B]">
                          <ResilientImage
                            src={vid.thumbnailUrl}
                            alt={vid.title}
                            fallbackTitle={vid.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          {vid.duration ? (
                            <span className="absolute bottom-3 right-3 font-mono text-xs tabular-nums text-[#F4EFE4]">
                              {vid.duration}
                            </span>
                          ) : null}
                        </div>
                        <div className="p-5">
                          <div className="flex items-center gap-2 text-xs text-[#5C6B66]">
                            <span>{vid.viewsLabel || 'Video'}</span>
                            {vid.publishedLabel ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{vid.publishedLabel}</span>
                              </>
                            ) : null}
                          </div>
                          <h3 className="font-display mt-1.5 text-base font-bold leading-snug tracking-tight text-[#0F1A17] group-hover:text-[#0F6B54]">
                            {vid.title}
                          </h3>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </section>

        {/* All Sites & Social Media Channels */}
        <section id="kanal" className="border-t border-[#E2E6E1] bg-[#FBFBF8] py-16 lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1A17] sm:text-3xl">
                  Seluruh Sosial Media &amp; Situs Resmi
                </h2>
                <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[#4A5954] sm:text-base">
                  Ikuti karya musik &amp; animasi islami serta akses layanan resmi PT Triva Digital Solution.
                </p>
              </div>

              <div
                className="flex w-fit items-center gap-1 rounded-lg bg-[#E9EDE8] p-1"
                role="tablist"
                aria-label="Filter kategori kanal"
              >
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'youtube', label: 'YouTube' },
                    { id: 'social', label: 'Sosial' },
                    { id: 'web', label: 'Layanan Web' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      filter === tab.id
                        ? 'bg-white text-[#0F1A17] shadow-xs'
                        : 'text-[#4A5954] hover:text-[#0F1A17]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredChannels.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-[#E2E6E1] bg-white p-10 text-center">
                <p className="text-sm text-[#4A5954]">
                  Tidak ada kanal aktif pada kategori ini.
                </p>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredChannels.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between rounded-2xl border border-[#E2E6E1] bg-white p-6 transition-colors hover:border-[#0F6B54]/50"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F4F1] text-[#0F6B54] transition-colors group-hover:bg-[#0F6B54] group-hover:text-white">
                          <ChannelIcon type={ch.type} className="h-4.5 w-4.5" />
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 text-[#87948F] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F6B54]"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="mt-4 flex items-center gap-1.5 text-xs text-[#5C6B66]">
                        <span>{CHANNEL_TYPE_LABELS[ch.type]}</span>
                        {ch.audienceLabel ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{ch.audienceLabel}</span>
                          </>
                        ) : null}
                      </div>

                      <h3 className="font-display mt-1 text-lg font-bold tracking-tight text-[#0F1A17] group-hover:text-[#0F6B54]">
                        {ch.name}
                      </h3>

                      {ch.description ? (
                        <p className="mt-1.5 text-sm leading-relaxed text-[#4A5954]">
                          {ch.description}
                        </p>
                      ) : null}
                    </div>

                    {ch.handle ? (
                      <div className="mt-5 border-t border-[#EFF2EE] pt-3 font-mono text-xs text-[#5C6B66] truncate">
                        {ch.handle}
                      </div>
                    ) : null}
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How 1-Upload Works + About */}
        <section id="tentang" className="border-t border-[#E2E6E1] bg-[#0B1F1B] py-16 text-white lg:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  1 Upload untuk YouTube, Instagram, Facebook &amp; Situs
                </h2>
                <p className="mt-4 max-w-[52ch] text-sm leading-relaxed tracking-[0.01em] text-[#D7E2DD] sm:text-base">
                  {profile.aboutText}
                </p>
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B54] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#148468] whitespace-nowrap shrink-0"
                  >
                    <span>Buka Studio Multi-Upload</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-white/10 lg:col-span-7">
                {[
                  {
                    num: '01.',
                    title: 'Unggah video atau desain sekali',
                    desc: 'Pilih file musik, animasi, atau gambar, tulis judul dan deskripsi utama dalam satu formulir terpusat.',
                  },
                  {
                    num: '02.',
                    title: 'Format otomatis sesuai kanal resmi',
                    desc: 'Sistem langsung merapikan deskripsi YouTube @TrivaDigitalSolution (lengkap ajakan subscribe), caption Instagram/Facebook @TrivaDigitalSolusi, utas X (maks 280 karakter), serta ringkasan web.',
                  },
                  {
                    num: '03.',
                    title: 'Jadwalkan, salin & tandai status tayang',
                    desc: 'Simpan ke database Firebase, centang platform mana saja yang sudah diunggah, dan ekspor jadwal ke CSV kapan pun dibutuhkan.',
                  },
                ].map((step) => (
                  <div key={step.num} className="grid grid-cols-1 gap-3 py-6 first:pt-0 sm:grid-cols-12">
                    <div className="font-mono text-sm tabular-nums text-[#D9B66A] sm:col-span-2">
                      {step.num}
                    </div>
                    <div className="sm:col-span-10">
                      <h3 className="font-display text-lg font-semibold tracking-tight text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-[#CBD8D3]">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E6E1] bg-white py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div className="text-sm text-[#4A5954]">
            <span className="font-display font-semibold text-[#0F1A17]">
              PT Triva Digital Solution
            </span>
            <span className="mx-2 text-[#C9D2CC]" aria-hidden="true">
              ·
            </span>
            <span>{new Date().getFullYear()}</span>
            <span className="mx-2 hidden text-[#C9D2CC] sm:inline" aria-hidden="true">
              ·
            </span>
            <a
              href="https://wa.me/6285700011963"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-xs text-[#5C6B66] hover:text-[#0F6B54] sm:mt-0 sm:inline sm:text-sm"
            >
              WhatsApp +62 857-0001-1963
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#4A5954]">
            <a
              href="https://www.youtube.com/@TrivaDigitalSolution"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F1A17] whitespace-nowrap shrink-0"
            >
              YouTube
            </a>
            <a
              href="https://www.instagram.com/TrivaDigitalSolution"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F1A17] whitespace-nowrap shrink-0"
            >
              Instagram
            </a>
            <a
              href="https://www.facebook.com/TrivaDigitalSolusi"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F1A17] whitespace-nowrap shrink-0"
            >
              Facebook
            </a>
            <button
              type="button"
              onClick={onOpenStudio}
              className="font-medium text-[#0F6B54] hover:text-[#0B5442] whitespace-nowrap shrink-0"
            >
              Studio Multi-Upload
            </button>
          </div>
        </div>
      </footer>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}
