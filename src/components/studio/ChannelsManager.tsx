import { useState, type FormEvent } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { CHANNEL_TYPE_LABELS } from '../../data/seedData';
import type { ChannelItem, ChannelType } from '../../types';
import { ChannelIcon } from '../ChannelIcon';

interface ChannelsManagerProps {
  channels: ChannelItem[];
  onCreate: (payload: Omit<ChannelItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (
    id: string,
    payload: Omit<ChannelItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_FORM: Omit<ChannelItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> = {
  name: '',
  type: 'website',
  handle: '',
  url: 'https://',
  description: '',
  audienceLabel: '',
  isActive: true,
  isFeatured: false,
  isPublic: true,
  sortOrder: 10,
};

export function ChannelsManager({ channels, onCreate, onUpdate, onDelete }: ChannelsManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: channels.length + 1 });
    setErrorMsg(null);
    setFormOpen(true);
  };

  const openEdit = (ch: ChannelItem) => {
    setEditingId(ch.id);
    setForm({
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
    });
    setErrorMsg(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!form.name.trim()) {
      setErrorMsg('Nama situs atau kanal wajib diisi.');
      return;
    }
    if (!/^https?:\/\//.test(form.url.trim())) {
      setErrorMsg('URL harus diawali https:// atau http://.');
      return;
    }
    setIsSaving(true);
    try {
      if (editingId) {
        await onUpdate(editingId, form);
      } else {
        await onCreate(form);
      }
      setFormOpen(false);
      setEditingId(null);
    } catch {
      setErrorMsg('Gagal menyimpan data kanal.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F1A17]">
            Situs &amp; Kanal Sosial Media
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Seluruh kanal aktif ditampilkan di halaman promosi publik dan tersedia sebagai tujuan di Studio 1-Upload.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B5442] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Kanal</span>
        </button>
      </div>

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#CBD5E1] bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0F1A17]">
              {editingId ? 'Edit Kanal' : 'Tambah Situs / Kanal Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F1A17]"
              aria-label="Tutup form kanal"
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
            <div>
              <label htmlFor="ch-name" className="block text-xs font-medium text-[#334155]">
                Nama Kanal / Situs
              </label>
              <input
                id="ch-name"
                type="text"
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Contoh: YouTube Utama"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div>
              <label htmlFor="ch-type" className="block text-xs font-medium text-[#334155]">
                Platform
              </label>
              <select
                id="ch-type"
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as ChannelType }))}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              >
                {Object.entries(CHANNEL_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ch-handle" className="block text-xs font-medium text-[#334155]">
                Username / Domain
              </label>
              <input
                id="ch-handle"
                type="text"
                maxLength={100}
                value={form.handle}
                onChange={(e) => setForm((p) => ({ ...p, handle: e.target.value }))}
                placeholder="@trivacloud atau namasitus.com"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div>
              <label htmlFor="ch-url" className="block text-xs font-medium text-[#334155]">
                URL Lengkap
              </label>
              <input
                id="ch-url"
                type="url"
                maxLength={300}
                value={form.url}
                onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                placeholder="https://youtube.com/@namachannel"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div>
              <label htmlFor="ch-label" className="block text-xs font-medium text-[#334155]">
                Label Ringkas (opsional)
              </label>
              <input
                id="ch-label"
                type="text"
                maxLength={40}
                value={form.audienceLabel}
                onChange={(e) => setForm((p) => ({ ...p, audienceLabel: e.target.value }))}
                placeholder="Contoh: Reels & Post / 12K pengikut"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div>
              <label htmlFor="ch-order" className="block text-xs font-medium text-[#334155]">
                Urutan Tampil
              </label>
              <input
                id="ch-order"
                type="number"
                min={0}
                max={1000}
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 font-mono text-sm tabular-nums text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ch-desc" className="block text-xs font-medium text-[#334155]">
                Deskripsi Singkat
              </label>
              <textarea
                id="ch-desc"
                rows={2}
                maxLength={240}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Jelaskan jenis konten yang dibagikan di situs atau akun ini."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#0F1A17] focus:border-[#0F6B54]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-[#334155]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F6B54]"
              />
              <span>Aktif di daftar tujuan</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => setForm((p) => ({ ...p, isPublic: e.target.checked }))}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#0F6B54]"
              />
              <span>Promosikan di halaman publik</span>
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
              {isSaving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Kanal'}
            </button>
          </div>
        </form>
      ) : null}

      {channels.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E6E1] bg-white p-12 text-center">
          <p className="text-sm text-[#475569]">
            Belum ada situs atau akun media sosial tersimpan. Tambahkan kanal pertama Anda untuk mulai mengelola promosi dan multi-upload.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2E6E1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#E2E6E1] bg-[#F8FAFC] text-xs font-medium text-[#475569]">
                <tr>
                  <th className="px-5 py-3">Kanal</th>
                  <th className="px-5 py-3">Platform</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Urutan</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {channels.map((ch) => (
                  <tr key={ch.id} className="hover:bg-[#FBFBF8]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#0F1A17]">
                          <ChannelIcon type={ch.type} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-[#0F1A17]">{ch.name}</div>
                          <div className="truncate font-mono text-xs text-[#64748B]">
                            {ch.handle || ch.url}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">{CHANNEL_TYPE_LABELS[ch.type]}</td>
                    <td className="px-5 py-3.5 text-xs text-[#475569]">
                      {ch.isActive ? 'Aktif' : 'Nonaktif'} · {ch.isPublic ? 'Publik' : 'Privat'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#64748B]">
                      {ch.sortOrder}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={ch.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F1A17]"
                          aria-label={`Buka ${ch.name}`}
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(ch)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F1A17]"
                          aria-label={`Edit ${ch.name}`}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(ch.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-red-700"
                          aria-label={`Hapus ${ch.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
