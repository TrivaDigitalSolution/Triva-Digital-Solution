import { useEffect, useState, type FormEvent } from 'react';
import type { CreatorProfile } from '../../types';

interface ProfileEditorProps {
  profile: CreatorProfile;
  onSave: (payload: Omit<CreatorProfile, 'ownerId' | 'updatedAt'>) => Promise<void>;
}

export function ProfileEditor({ profile, onSave }: ProfileEditorProps) {
  const [form, setForm] = useState<Omit<CreatorProfile, 'ownerId' | 'updatedAt'>>({
    brandName: profile.brandName,
    tagline: profile.tagline,
    headline: profile.headline,
    subheadline: profile.subheadline,
    aboutText: profile.aboutText,
    heroImage: profile.heroImage,
    youtubeChannelUrl: profile.youtubeChannelUrl,
    youtubeHandle: profile.youtubeHandle,
    primarySiteUrl: profile.primarySiteUrl,
    subscriberLabel: profile.subscriberLabel,
    isPublic: profile.isPublic,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm({
      brandName: profile.brandName,
      tagline: profile.tagline,
      headline: profile.headline,
      subheadline: profile.subheadline,
      aboutText: profile.aboutText,
      heroImage: profile.heroImage,
      youtubeChannelUrl: profile.youtubeChannelUrl,
      youtubeHandle: profile.youtubeHandle,
      primarySiteUrl: profile.primarySiteUrl,
      subscriberLabel: profile.subscriberLabel,
      isPublic: profile.isPublic,
    });
  }, [profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    if (!form.brandName.trim() || !form.headline.trim()) {
      setErrorMsg('Nama brand dan judul utama wajib diisi.');
      return;
    }
    setIsSaving(true);
    try {
      await onSave(form);
      setFeedback('Profil halaman publik berhasil diperbarui.');
    } catch {
      setErrorMsg('Gagal menyimpan profil. Periksa URL dan pastikan akun sudah terverifikasi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F1A17]">
          Profil Halaman Publik
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Sesuaikan tampilan halaman promosi utama Anda yang dilihat pengunjung dan penonton YouTube.
        </p>
      </div>

      {errorMsg ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMsg}
        </div>
      ) : null}

      {feedback ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      ) : null}

      <div className="rounded-2xl border border-[#E2E6E1] bg-white p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-brand" className="block text-xs font-medium text-[#334155]">
              Nama Brand / Situs
            </label>
            <input
              id="pf-brand"
              type="text"
              maxLength={80}
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div>
            <label htmlFor="pf-tagline" className="block text-xs font-medium text-[#334155]">
              Tagline Singkat
            </label>
            <input
              id="pf-tagline"
              type="text"
              maxLength={120}
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pf-headline" className="block text-xs font-medium text-[#334155]">
              Judul Utama (Hero)
            </label>
            <input
              id="pf-headline"
              type="text"
              maxLength={140}
              value={form.headline}
              onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pf-sub" className="block text-xs font-medium text-[#334155]">
              Deskripsi Singkat Hero
            </label>
            <textarea
              id="pf-sub"
              rows={3}
              maxLength={360}
              value={form.subheadline}
              onChange={(e) => setForm((p) => ({ ...p, subheadline: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm leading-relaxed text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div>
            <label htmlFor="pf-yt-url" className="block text-xs font-medium text-[#334155]">
              URL Channel YouTube Utama
            </label>
            <input
              id="pf-yt-url"
              type="url"
              maxLength={300}
              value={form.youtubeChannelUrl}
              onChange={(e) => setForm((p) => ({ ...p, youtubeChannelUrl: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div>
            <label htmlFor="pf-yt-handle" className="block text-xs font-medium text-[#334155]">
              Handle YouTube
            </label>
            <input
              id="pf-yt-handle"
              type="text"
              maxLength={80}
              value={form.youtubeHandle}
              onChange={(e) => setForm((p) => ({ ...p, youtubeHandle: e.target.value }))}
              placeholder="@NamaChannel"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div>
            <label htmlFor="pf-sub-label" className="block text-xs font-medium text-[#334155]">
              Keterangan di Foto Hero
            </label>
            <input
              id="pf-sub-label"
              type="text"
              maxLength={40}
              value={form.subscriberLabel}
              onChange={(e) => setForm((p) => ({ ...p, subscriberLabel: e.target.value }))}
              placeholder="Video & Tutorial Rutin"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div>
            <label htmlFor="pf-site" className="block text-xs font-medium text-[#334155]">
              URL Website Utama
            </label>
            <input
              id="pf-site"
              type="url"
              maxLength={300}
              value={form.primarySiteUrl}
              onChange={(e) => setForm((p) => ({ ...p, primarySiteUrl: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pf-about" className="block text-xs font-medium text-[#334155]">
              Cerita Singkat / Tentang
            </label>
            <textarea
              id="pf-about"
              rows={4}
              maxLength={1200}
              value={form.aboutText}
              onChange={(e) => setForm((p) => ({ ...p, aboutText: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm leading-relaxed text-[#0F1A17] focus:border-[#0F6B54]"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E6E1] pt-5">
          <label className="flex items-center gap-2 text-sm text-[#334155]">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm((p) => ({ ...p, isPublic: e.target.checked }))}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F6B54]"
            />
            <span>Tampilkan profil ini di halaman publik</span>
          </label>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-[#0F6B54] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B5442] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </div>
    </form>
  );
}
