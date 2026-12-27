import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { extractYouTubeId, THUMB_ANIMASI, THUMB_LOFI, THUMB_SHOLAWAT } from '../../data/seedData';
import type { VideoItem } from '../../types';
import { ResilientImage } from '../ResilientImage';

interface VideosManagerProps {
  videos: VideoItem[];
  onCreate: (payload: Omit<VideoItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (
    id: string,
    payload: Omit<VideoItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const THUMB_PRESETS = [
  { label: 'Sholawat & Musik', url: THUMB_SHOLAWAT },
  { label: 'Animasi Islami', url: THUMB_ANIMASI },
  { label: 'Lofi Islami', url: THUMB_LOFI },
];

const EMPTY_VIDEO: Omit<VideoItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> = {
  title: '',
  youtubeUrl: 'https://www.youtube.com/watch?v=',
  youtubeId: '',
  thumbnailUrl: THUMB_SHOLAWAT,
  duration: '',
  viewsLabel: 'Musik & Animasi Islami',
  summary: '',
  publishedLabel: '@TrivaDigitalSolution',
  isFeatured: false,
  isPublic: true,
};

export function VideosManager({ videos, onCreate, onUpdate, onDelete }: VideosManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_VIDEO);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_VIDEO, isFeatured: videos.length === 0 });
    setErrorMsg(null);
    setFormOpen(true);
  };

  const openEdit = (v: VideoItem) => {
    setEditingId(v.id);
    setForm({
      title: v.title,
      youtubeUrl: v.youtubeUrl,
      youtubeId: v.youtubeId,
      thumbnailUrl: v.thumbnailUrl,
      duration: v.duration,
      viewsLabel: v.viewsLabel,
      summary: v.summary,
      publishedLabel: v.publishedLabel,
      isFeatured: v.isFeatured,
      isPublic: v.isPublic,
    });
    setErrorMsg(null);
    setFormOpen(true);
  };

  const handleUrlChange = (url: string) => {
    const id = extractYouTubeId(url);
    setForm((p) => ({
      ...p,
      youtubeUrl: url,
      youtubeId: id,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!form.title.trim()) {
      setErrorMsg('Judul video wajib diisi.');
      return;
    }
    if (!/^https?:\/\//.test(form.youtubeUrl.trim())) {
      setErrorMsg('URL YouTube harus diawali https:// atau http://.');
      return;
    }
    const resolvedId = form.youtubeId.trim() || extractYouTubeId(form.youtubeUrl);
    setIsSaving(true);
    try {
      const payload = { ...form, youtubeId: resolvedId };
      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onCreate(payload);
      }
      setFormOpen(false);
      setEditingId(null);
    } catch {
      setErrorMsg('Gagal menyimpan video YouTube.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F1A17]">
            Video YouTube Promosi
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Tempel tautan video YouTube Anda untuk menampilkan kartu promosi dan pemutar embed langsung di halaman utama.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B5442] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Video</span>
        </button>
      </div>

      {formOpen ? (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-[#CBD5E1] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0F1A17]">
              {editingId ? 'Edit Video YouTube' : 'Tambah Video YouTube'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
              aria-label="Tutup form video"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {errorMsg ? (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {errorMsg}
            </div>
          ) : null}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="vid-title" className="block text-xs font-medium text-[#334155]">
                Judul Video
              </label>
              <input
                id="vid-title"
                type="text"
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Judul video YouTube Anda"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="vid-url" className="block text-xs font-medium text-[#334155]">
                URL YouTube
              </label>
              <input
                id="vid-url"
                type="url"
                maxLength={300}
                value={form.youtubeUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
              {form.youtubeId ? (
                <p className="mt-1 font-mono text-[11px] text-emerald-700">
                  ID Embed terdeteksi: {form.youtubeId}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="vid-duration" className="block text-xs font-medium text-[#334155]">
                Durasi
              </label>
              <input
                id="vid-duration"
                type="text"
                maxLength={20}
                value={form.duration}
                onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                placeholder="12:30"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 font-mono text-sm tabular-nums text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div>
              <label htmlFor="vid-label" className="block text-xs font-medium text-[#334155]">
                Kategori / Label
              </label>
              <input
                id="vid-label"
                type="text"
                maxLength={40}
                value={form.viewsLabel}
                onChange={(e) => setForm((p) => ({ ...p, viewsLabel: e.target.value }))}
                placeholder="Episode Unggulan"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div>
              <label htmlFor="vid-date" className="block text-xs font-medium text-[#334155]">
                Bulan / Tanggal Rilis
              </label>
              <input
                id="vid-date"
                type="text"
                maxLength={40}
                value={form.publishedLabel}
                onChange={(e) => setForm((p) => ({ ...p, publishedLabel: e.target.value }))}
                placeholder="Desember 2026"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div>
              <label htmlFor="vid-thumb" className="block text-xs font-medium text-[#334155]">
                URL Thumbnail (opsional)
              </label>
              <input
                id="vid-thumb"
                type="text"
                maxLength={500}
                value={form.thumbnailUrl}
                onChange={(e) => setForm((p) => ({ ...p, thumbnailUrl: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-medium text-[#334155]">Pilih Thumbnail Cepat</span>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {THUMB_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, thumbnailUrl: preset.url }))}
                    className={`overflow-hidden rounded-lg border text-left transition-colors ${
                      form.thumbnailUrl === preset.url
                        ? 'border-[#0F6B54] ring-2 ring-[#0F6B54]/20'
                        : 'border-[#E2E6E1] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="aspect-video w-full object-cover" />
                    <div className="px-2 py-1 text-[11px] font-medium text-[#334155]">
                      {preset.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="vid-summary" className="block text-xs font-medium text-[#334155]">
                Ringkasan Video
              </label>
              <textarea
                id="vid-summary"
                rows={3}
                maxLength={300}
                value={form.summary}
                onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Ceritakan singkat isi video ini untuk menarik penonton."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-[#334155]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F6B54]"
              />
              <span>Jadikan video utama di halaman depan</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => setForm((p) => ({ ...p, isPublic: e.target.checked }))}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F6B54]"
              />
              <span>Tampilkan di halaman publik</span>
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#E2E6E1] pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B5442] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isSaving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Video'}
            </button>
          </div>
        </form>
      ) : null}

      {videos.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E6E1] bg-white p-12 text-center">
          <p className="text-sm text-[#475569]">
            Belum ada video YouTube ditambahkan. Tambahkan video unggulan Anda agar pengunjung bisa langsung menonton dari halaman utama.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {videos.map((vid) => (
            <div
              key={vid.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E6E1] bg-white"
            >
              <div className="relative aspect-video bg-[#0F1A17]">
                <ResilientImage
                  src={vid.thumbnailUrl}
                  alt={vid.title}
                  fallbackTitle={vid.title}
                  className="h-full w-full object-cover"
                />
                {vid.duration ? (
                  <span className="absolute bottom-2.5 right-2.5 rounded bg-black/75 px-2 py-0.5 font-mono text-[11px] tabular-nums text-white">
                    {vid.duration}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="text-xs text-[#64748B]">
                    {vid.isFeatured ? 'Video Utama · ' : ''}
                    {vid.isPublic ? 'Publik' : 'Tersembunyi'}
                  </div>
                  <h3 className="font-display mt-1 line-clamp-2 text-base font-bold tracking-tight text-[#0F1A17]">
                    {vid.title}
                  </h3>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#F1F5F9] pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(vid)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E6E1] px-2.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(vid.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E6E1] text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    aria-label={`Hapus ${vid.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
