import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Sparkles, UploadCloud, X } from 'lucide-react';
import { CHANNEL_TYPE_LABELS, generateAdaptedCaptions } from '../../data/seedData';
import type { ChannelItem, MediaType, UploadPackage, UploadStatus } from '../../types';
import { ChannelIcon } from '../ChannelIcon';

interface UploadComposerProps {
  channels: ChannelItem[];
  youtubeHandle: string;
  editingUpload: UploadPackage | null;
  onCancelEdit: () => void;
  onSave: (
    payload: Omit<UploadPackage, 'id' | 'ownerId' | 'publishedChannelIds' | 'createdAt' | 'updatedAt'>,
    editingId?: string,
  ) => Promise<void>;
}

export function UploadComposer({
  channels,
  youtubeHandle,
  editingUpload,
  onCancelEdit,
  onSave,
}: UploadComposerProps) {
  const activeChannels = useMemo(() => channels.filter((c) => c.isActive), [channels]);

  const [title, setTitle] = useState(editingUpload?.title ?? '');
  const [baseCaption, setBaseCaption] = useState(editingUpload?.baseCaption ?? '');
  const [hashtags, setHashtags] = useState(
    editingUpload?.hashtags ?? '#Sholawat #MusikIslami #AnimasiIslami #TrivaDigitalSolution',
  );
  const [mediaType, setMediaType] = useState<MediaType>(editingUpload?.mediaType ?? 'video');
  const [mediaLink, setMediaLink] = useState(editingUpload?.mediaLink ?? '');
  const [mediaFileName, setMediaFileName] = useState(editingUpload?.mediaFileName ?? '');
  const [scheduledFor, setScheduledFor] = useState(editingUpload?.scheduledFor ?? '');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    editingUpload?.targetChannelIds ?? activeChannels.map((c) => c.id),
  );

  const [captionYoutube, setCaptionYoutube] = useState(editingUpload?.captionYoutube ?? '');
  const [captionShort, setCaptionShort] = useState(editingUpload?.captionShort ?? '');
  const [captionThread, setCaptionThread] = useState(editingUpload?.captionThread ?? '');
  const [captionWeb, setCaptionWeb] = useState(editingUpload?.captionWeb ?? '');

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<'image' | 'video' | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingUpload) {
      setTitle(editingUpload.title);
      setBaseCaption(editingUpload.baseCaption);
      setHashtags(editingUpload.hashtags);
      setMediaType(editingUpload.mediaType);
      setMediaLink(editingUpload.mediaLink);
      setMediaFileName(editingUpload.mediaFileName);
      setScheduledFor(editingUpload.scheduledFor);
      setSelectedIds(editingUpload.targetChannelIds);
      setCaptionYoutube(editingUpload.captionYoutube);
      setCaptionShort(editingUpload.captionShort);
      setCaptionThread(editingUpload.captionThread);
      setCaptionWeb(editingUpload.captionWeb);
      setFeedback(null);
      setErrorMsg(null);
    }
  }, [editingUpload]);

  useEffect(() => {
    if (!editingUpload && selectedIds.length === 0 && activeChannels.length > 0) {
      setSelectedIds(activeChannels.map((c) => c.id));
    }
  }, [activeChannels, editingUpload, selectedIds.length]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = (file: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setMediaFileName(file.name);
    if (file.type.startsWith('video/')) {
      setPreviewKind('video');
      setMediaType('video');
    } else if (file.type.startsWith('image/')) {
      setPreviewKind('image');
      setMediaType('image');
    } else {
      setPreviewKind(null);
    }
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewKind(null);
    setMediaFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleChannel = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleAdaptCaptions = () => {
    if (!title.trim() && !baseCaption.trim()) {
      setErrorMsg('Isi judul atau caption utama terlebih dahulu sebelum membuat versi platform.');
      return;
    }
    setErrorMsg(null);
    const adapted = generateAdaptedCaptions({
      title,
      baseCaption,
      hashtags,
      mediaLink,
      youtubeHandle,
    });
    setCaptionYoutube(adapted.captionYoutube);
    setCaptionShort(adapted.captionShort);
    setCaptionThread(adapted.captionThread);
    setCaptionWeb(adapted.captionWeb);
    setFeedback('Caption untuk semua format platform berhasil disesuaikan.');
  };

  const handleCopy = async (key: string, text: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setErrorMsg('Gagal menyalin otomatis. Silakan blok teks dan salin manual.');
    }
  };

  const submitWithStatus = async (status: UploadStatus) => {
    setErrorMsg(null);
    setFeedback(null);

    if (!title.trim()) {
      setErrorMsg('Judul upload wajib diisi.');
      return;
    }
    if (!baseCaption.trim()) {
      setErrorMsg('Caption atau deskripsi utama wajib diisi.');
      return;
    }
    if (selectedIds.length === 0) {
      setErrorMsg('Pilih minimal satu situs atau kanal tujuan.');
      return;
    }
    if (mediaLink.trim() && !/^(https?:\/\/|\/)/.test(mediaLink.trim())) {
      setErrorMsg('Tautan media harus diawali https:// atau http://.');
      return;
    }

    const adaptedFallback = generateAdaptedCaptions({
      title,
      baseCaption,
      hashtags,
      mediaLink,
      youtubeHandle,
    });

    setIsSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          baseCaption: baseCaption.trim(),
          hashtags: hashtags.trim(),
          mediaType,
          mediaLink: mediaLink.trim(),
          mediaFileName: mediaFileName.trim(),
          captionYoutube: (captionYoutube.trim() || adaptedFallback.captionYoutube).slice(0, 3000),
          captionShort: (captionShort.trim() || adaptedFallback.captionShort).slice(0, 1500),
          captionThread: (captionThread.trim() || adaptedFallback.captionThread).slice(0, 300),
          captionWeb: (captionWeb.trim() || adaptedFallback.captionWeb).slice(0, 2500),
          targetChannelIds: selectedIds.slice(0, 20),
          status,
          scheduledFor: scheduledFor.trim(),
        },
        editingUpload?.id,
      );

      if (!editingUpload) {
        setTitle('');
        setBaseCaption('');
        setMediaLink('');
        setScheduledFor('');
        setCaptionYoutube('');
        setCaptionShort('');
        setCaptionThread('');
        setCaptionWeb('');
        clearFile();
      }
      setFeedback(
        status === 'published'
          ? 'Paket upload disimpan dengan status selesai tayang.'
          : status === 'scheduled'
            ? 'Paket upload masuk ke antrean terjadwal.'
            : 'Draf multi-platform berhasil disimpan.',
      );
    } catch {
      setErrorMsg('Gagal menyimpan ke database. Pastikan Anda sudah masuk dengan akun Google terverifikasi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F1A17]">
            {editingUpload ? 'Edit Paket Upload' : '1 Upload untuk Semua Tempat'}
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Siapkan satu materi konten, sesuaikan format teks untuk tiap platform, lalu simpan atau jadwalkan ke antrean distribusi Anda.
          </p>
        </div>
        {editingUpload ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            Batal edit
          </button>
        ) : null}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      ) : null}

      {feedback ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {feedback}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Left: Core Upload Input */}
        <div className="space-y-6 xl:col-span-7">
          <div className="rounded-2xl border border-[#E2E6E1] bg-white p-6">
            <h2 className="font-display text-base font-bold tracking-tight text-[#0F1A17]">
              Materi Utama
            </h2>

            <div className="mt-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFile(file);
                }}
                className={`relative rounded-xl border border-dashed p-5 text-center transition-colors ${
                  isDragging
                    ? 'border-[#0F6B54] bg-[#0F6B54]/5'
                    : 'border-[#CBD5E1] bg-[#FBFBF8] hover:border-[#94A3B8]'
                }`}
              >
                {previewUrl ? (
                  <div className="relative overflow-hidden rounded-lg bg-[#0F1A17]">
                    {previewKind === 'video' ? (
                      <video src={previewUrl} controls className="max-h-64 w-full object-contain" />
                    ) : (
                      <img
                        src={previewUrl}
                        alt={mediaFileName || 'Pratinjau media'}
                        className="max-h-64 w-full object-contain"
                      />
                    )}
                    <button
                      type="button"
                      onClick={clearFile}
                      className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                      aria-label="Hapus file pratinjau"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <div className="border-t border-white/10 bg-[#0F1A17] px-3 py-2 text-left text-xs text-slate-300 truncate">
                      {mediaFileName} · pratinjau lokal sesi ini
                    </div>
                  </div>
                ) : (
                  <div className="py-3">
                    <UploadCloud className="mx-auto h-7 w-7 text-[#64748B]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-medium text-[#0F1A17]">
                      Tarik file video atau gambar ke sini
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Pratinjau langsung di browser. Nama file &amp; tautan media disimpan di database Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 rounded-lg border border-[#CBD5E1] bg-white px-4 py-1.5 text-xs font-medium text-[#0F1A17] hover:bg-[#F1F5F9] whitespace-nowrap shrink-0"
                    >
                      Pilih File
                    </button>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="upload-title" className="block text-xs font-medium text-[#334155]">
                  Judul Konten
                </label>
                <input
                  id="upload-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Sholawat & Musik Religi Penyejuk Hati — Vol. 1"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F1A17] placeholder:text-[#94A3B8] focus:border-[#0F6B54]"
                />
              </div>

              <div>
                <label htmlFor="upload-type" className="block text-xs font-medium text-[#334155]">
                  Tipe Konten
                </label>
                <select
                  id="upload-type"
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as MediaType)}
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
                >
                  <option value="video">Video</option>
                  <option value="image">Gambar / Desain</option>
                  <option value="article">Artikel / Blog</option>
                  <option value="link">Tautan / Pengumuman</option>
                </select>
              </div>

              <div>
                <label htmlFor="upload-schedule" className="block text-xs font-medium text-[#334155]">
                  Jadwal Tayang (opsional)
                </label>
                <input
                  id="upload-schedule"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F1A17] font-mono tabular-nums focus:border-[#0F6B54]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="upload-caption" className="block text-xs font-medium text-[#334155]">
                  Caption / Deskripsi Utama
                </label>
                <textarea
                  id="upload-caption"
                  rows={5}
                  maxLength={2200}
                  value={baseCaption}
                  onChange={(e) => setBaseCaption(e.target.value)}
                  placeholder="Tulis inti cerita, poin penting, atau ringkasan video Anda sekali saja di sini..."
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0F1A17] placeholder:text-[#94A3B8] focus:border-[#0F6B54]"
                />
                <div className="mt-1 text-right font-mono text-[11px] tabular-nums text-[#64748B]">
                  {baseCaption.length} / 2200
                </div>
              </div>

              <div>
                <label htmlFor="upload-hashtags" className="block text-xs font-medium text-[#334155]">
                  Tagar
                </label>
                <input
                  id="upload-hashtags"
                  type="text"
                  maxLength={300}
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  placeholder="#Sholawat #MusikIslami #AnimasiIslami"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F1A17] placeholder:text-[#94A3B8] focus:border-[#0F6B54]"
                />
              </div>

              <div>
                <label htmlFor="upload-link" className="block text-xs font-medium text-[#334155]">
                  Tautan Tujuan / Video (opsional)
                </label>
                <input
                  id="upload-link"
                  type="url"
                  maxLength={400}
                  value={mediaLink}
                  onChange={(e) => setMediaLink(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F1A17] placeholder:text-[#94A3B8] focus:border-[#0F6B54]"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E6E1] pt-5">
              <p className="max-w-[42ch] text-xs text-[#64748B]">
                Klik tombol di samping untuk menyesuaikan caption otomatis ke format YouTube, IG/TikTok, X, dan Website.
              </p>
              <button
                type="button"
                onClick={handleAdaptCaptions}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F1A17] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E293B] whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buat Versi Semua Platform</span>
              </button>
            </div>
          </div>

          {/* Target Channels Selection */}
          <div className="rounded-2xl border border-[#E2E6E1] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold tracking-tight text-[#0F1A17]">
                  Pilih Situs &amp; Kanal Tujuan
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {selectedIds.length} dari {activeChannels.length} kanal aktif dipilih
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setSelectedIds(activeChannels.map((c) => c.id))}
                  className="text-[#0F6B54] hover:underline whitespace-nowrap shrink-0"
                >
                  Pilih semua
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-[#64748B] hover:text-[#0F1A17] whitespace-nowrap shrink-0"
                >
                  Kosongkan
                </button>
              </div>
            </div>

            {activeChannels.length === 0 ? (
              <p className="mt-4 text-sm text-[#64748B]">
                Belum ada kanal aktif. Tambahkan situs atau akun media sosial di menu Situs &amp; Kanal.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeChannels.map((ch) => {
                  const checked = selectedIds.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => toggleChannel(ch.id)}
                      aria-pressed={checked}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-colors ${
                        checked
                          ? 'border-[#0F6B54] bg-[#0F6B54]/5'
                          : 'border-[#E2E6E1] bg-[#FBFBF8] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            checked ? 'bg-[#0F6B54] text-white' : 'bg-white text-[#475569] border border-[#E2E6E1]'
                          }`}
                        >
                          <ChannelIcon type={ch.type} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[#0F1A17]">{ch.name}</div>
                          <div className="truncate text-xs text-[#64748B]">
                            {CHANNEL_TYPE_LABELS[ch.type]}
                            {ch.handle ? ` · ${ch.handle}` : ''}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-[#0F6B54] bg-[#0F6B54] text-white'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        {checked ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <p className="mt-4 rounded-xl bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#475569]">
              Catatan koneksi: Pengiriman otomatis langsung ke server YouTube, Instagram, dan TikTok memerlukan otorisasi API resmi dari masing-masing platform. Studio ini menyimpan paket upload terpusat, memformat teks siap tempel untuk tiap kanal, dan membantu Anda melacak kanal mana saja yang sudah tayang.
            </p>
          </div>
        </div>

        {/* Right: Platform-Adapted Caption Preview & Actions */}
        <div className="space-y-5 xl:col-span-5">
          <div className="rounded-2xl border border-[#E2E6E1] bg-white p-6">
            <h2 className="font-display text-base font-bold tracking-tight text-[#0F1A17]">
              Versi Siap Upload per Platform
            </h2>

            <div className="mt-4 space-y-5">
              {(
                [
                  {
                    key: 'yt',
                    label: 'YouTube (Deskripsi Video)',
                    value: captionYoutube,
                    setter: setCaptionYoutube,
                    max: 3000,
                    rows: 4,
                  },
                  {
                    key: 'short',
                    label: 'Instagram, Facebook & TikTok',
                    value: captionShort,
                    setter: setCaptionShort,
                    max: 1500,
                    rows: 4,
                  },
                  {
                    key: 'thread',
                    label: 'X / Threads (Maks 280 karakter)',
                    value: captionThread,
                    setter: setCaptionThread,
                    max: 280,
                    rows: 3,
                  },
                  {
                    key: 'web',
                    label: 'Website & Blog',
                    value: captionWeb,
                    setter: setCaptionWeb,
                    max: 2500,
                    rows: 3,
                  },
                ] as const
              ).map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`cap-${field.key}`} className="text-xs font-medium text-[#334155]">
                      {field.label}
                    </label>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          field.key === 'thread' && field.value.length > 260
                            ? 'text-amber-700'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {field.value.length}/{field.max}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(field.key, field.value)}
                        disabled={!field.value.trim()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0F6B54] hover:text-[#0B5442] disabled:cursor-not-allowed disabled:text-[#94A3B8] whitespace-nowrap shrink-0"
                      >
                        {copiedKey === field.key ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <textarea
                    id={`cap-${field.key}`}
                    rows={field.rows}
                    maxLength={field.max}
                    value={field.value}
                    onChange={(e) => field.setter(e.target.value)}
                    placeholder="Klik 'Buat Versi Semua Platform' atau ketik manual di sini."
                    className="w-full rounded-lg border border-[#E2E6E1] bg-[#FBFBF8] px-3 py-2 text-xs leading-relaxed text-[#0F1A17] placeholder:text-[#94A3B8] focus:border-[#0F6B54] focus:bg-white"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E2E6E1] pt-5">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => submitWithStatus(scheduledFor ? 'scheduled' : 'published')}
                className="w-full rounded-lg bg-[#0F6B54] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B5442] disabled:opacity-60 whitespace-nowrap"
              >
                {isSaving
                  ? 'Menyimpan...'
                  : scheduledFor
                    ? 'Simpan & Jadwalkan'
                    : 'Simpan Paket Siap Sebar'}
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => submitWithStatus('draft')}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 whitespace-nowrap"
              >
                Simpan sebagai Draf
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
