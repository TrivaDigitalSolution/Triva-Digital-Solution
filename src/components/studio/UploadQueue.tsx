import { useMemo, useState } from 'react';
import { Check, Copy, Download, Pencil, Search, Trash2 } from 'lucide-react';
import { exportUploadsAsCsv } from '../../data/seedData';
import type { ChannelItem, UploadPackage, UploadStatus } from '../../types';
import { ChannelIcon } from '../ChannelIcon';

interface UploadQueueProps {
  uploads: UploadPackage[];
  channels: ChannelItem[];
  onEdit: (upload: UploadPackage) => void;
  onDelete: (uploadId: string) => Promise<void>;
  onToggleChannelPublished: (upload: UploadPackage, channelId: string) => Promise<void>;
  onOpenComposer: () => void;
}

const STATUS_LABELS: Record<UploadStatus, string> = {
  draft: 'Draf',
  scheduled: 'Terjadwal',
  published: 'Selesai',
};

export function UploadQueue({
  uploads,
  channels,
  onEdit,
  onDelete,
  onToggleChannelPublished,
  onOpenComposer,
}: UploadQueueProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | UploadStatus>('all');
  const [queryText, setQueryText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const channelMap = useMemo(() => new Map(channels.map((c) => [c.id, c])), [channels]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return uploads.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.baseCaption.toLowerCase().includes(q) ||
        item.hashtags.toLowerCase().includes(q)
      );
    });
  }, [uploads, statusFilter, queryText]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const handleExportCsv = () => {
    const csv = exportUploadsAsCsv(filtered, channels);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `antrean-multi-upload-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F1A17]">
            Antrean &amp; Riwayat Upload
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Pantau status distribusi tiap materi dan centang kanal yang sudah selesai ditayangkan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0F1A17] hover:bg-[#F8FAFC] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ekspor CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div
          className="flex w-fit items-center gap-1 rounded-lg bg-[#E2E6E1]/70 p-1"
          role="tablist"
          aria-label="Filter status upload"
        >
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'draft', label: 'Draf' },
              { id: 'scheduled', label: 'Terjadwal' },
              { id: 'published', label: 'Selesai' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-white text-[#0F1A17] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F1A17]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" aria-hidden="true" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Cari judul atau tagar..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2 pl-9 pr-3 text-sm text-[#0F1A17] placeholder:text-[#94A3B8] focus:border-[#0F6B54]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E6E1] bg-white p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#0F1A17]">
            {uploads.length === 0 ? 'Belum ada paket upload' : 'Tidak ada hasil yang cocok'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">
            {uploads.length === 0
              ? 'Buat materi pertama Anda di tab Upload Baru untuk menyiapkan konten ke seluruh situs dan media sosial sekaligus.'
              : 'Coba ubah kata kunci pencarian atau pilih filter status lainnya.'}
          </p>
          {uploads.length === 0 ? (
            <button
              type="button"
              onClick={onOpenComposer}
              className="mt-5 rounded-lg bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B5442] whitespace-nowrap shrink-0"
            >
              Buat Upload Pertama
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const totalTargets = item.targetChannelIds.length;
            const doneCount = item.targetChannelIds.filter((id) =>
              item.publishedChannelIds.includes(id),
            ).length;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E2E6E1] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span
                        className={`font-medium ${
                          item.status === 'published'
                            ? 'text-emerald-700'
                            : item.status === 'scheduled'
                              ? 'text-[#0F6B54]'
                              : 'text-[#475569]'
                        }`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{item.mediaType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {doneCount}/{totalTargets} kanal selesai
                      </span>
                      {item.scheduledFor ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {item.scheduledFor.replace('T', ' ')}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <h3 className="font-display mt-1.5 text-lg font-bold tracking-tight text-[#0F1A17]">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 max-w-[70ch] text-sm leading-relaxed text-[#475569]">
                      {item.baseCaption}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E6E1] px-3 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E6E1] text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                      aria-label={`Hapus ${item.title}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Per-channel progress checklist */}
                {item.targetChannelIds.length > 0 ? (
                  <div className="mt-4 border-t border-[#F1F5F9] pt-4">
                    <div className="mb-2 text-xs font-medium text-[#64748B]">
                      Centang kanal yang sudah diunggah:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {item.targetChannelIds.map((chId) => {
                        const ch = channelMap.get(chId);
                        const isDone = item.publishedChannelIds.includes(chId);
                        return (
                          <button
                            key={chId}
                            type="button"
                            onClick={() => onToggleChannelPublished(item, chId)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              isDone
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-[#E2E6E1] bg-[#FBFBF8] text-[#475569] hover:border-[#CBD5E1]'
                            }`}
                          >
                            {isDone ? (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : ch ? (
                              <ChannelIcon type={ch.type} className="h-3.5 w-3.5" />
                            ) : null}
                            <span>{ch?.name ?? 'Kanal'}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Quick copy buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#F1F5F9] pt-3 text-xs">
                  {(
                    [
                      { key: `${item.id}-yt`, label: 'Salin YouTube', text: item.captionYoutube },
                      { key: `${item.id}-short`, label: 'Salin IG/TikTok', text: item.captionShort },
                      { key: `${item.id}-thread`, label: 'Salin X', text: item.captionThread },
                      { key: `${item.id}-web`, label: 'Salin Web', text: item.captionWeb },
                    ] as const
                  )
                    .filter((b) => b.text)
                    .map((btn) => (
                      <button
                        key={btn.key}
                        type="button"
                        onClick={() => handleCopy(btn.key, btn.text)}
                        className="inline-flex items-center gap-1 font-medium text-[#0F6B54] hover:text-[#0B5442] whitespace-nowrap shrink-0"
                      >
                        {copiedId === btn.key ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{btn.label}</span>
                          </>
                        )}
                      </button>
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
