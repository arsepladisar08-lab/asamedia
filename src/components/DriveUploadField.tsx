import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, UploadCloud } from 'lucide-react';
import { gasRequest } from '../lib/gasClient';

export type UploadStatus = 'idle' | 'compressing' | 'uploading' | 'error' | 'done';

interface DriveUploadFieldProps {
  entity: 'PORTFOLIO' | 'TASKS';
  entityId: string;
  currentFileUrl?: string;
  label?: string;
  onUploaded?: (result: { fileId: string; fileUrl: string; visibility: string }) => void;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const TARGET_BYTES = 1024 * 1024;
const MAX_DIMENSION = 1600;

async function compressFileToBase64(file: File): Promise<{
  fileName: string;
  mimeType: string;
  base64: string;
}> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Format file harus JPEG, PNG, atau WebP.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca gambar untuk kompresi.'));
      el.src = objectUrl;
    });
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D tidak tersedia.');
    ctx.drawImage(img, 0, 0, width, height);

    const outMime = file.type === 'image/png' ? 'image/webp' : file.type;
    const qualities = [0.82, 0.68, 0.54, 0.42];
    let base64 = '';
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL(outMime, q);
      base64 = dataUrl.split(',')[1] || '';
      if (Math.floor((base64.length * 3) / 4) <= TARGET_BYTES) break;
    }
    return { fileName: file.name, mimeType: outMime, base64 };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function DriveUploadField({
  entity,
  entityId,
  currentFileUrl,
  label = 'Unggah Gambar ke Google Drive (JPEG/PNG/WebP)',
  onUploaded
}: DriveUploadFieldProps) {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [msg, setMsg] = useState(
    entity === 'PORTFOLIO'
      ? 'Otomatis dikompres ~1 MB • Disimpan di folder Drive Publik.'
      : 'Otomatis dikompres ~1 MB • Disimpan di folder Drive Private tim.'
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  async function executeUpload(file: File) {
    setStatus('compressing');
    setMsg('Mengompres gambar agar cepat diunggah...');
    try {
      const compressed = await compressFileToBase64(file);
      setStatus('uploading');
      setMsg('Meminta tiket & mengunggah ke Google Drive...');

      const ticketRes = await gasRequest<{ ticket: string }>(
        'file.ticket',
        { entity, entityId },
        { idempotent: false, maxRetries: 0 }
      );
      if (ticketRes.status !== 'success' || ticketRes.code !== 'OK' || !ticketRes.data?.ticket) {
        setStatus('error');
        setMsg(ticketRes.message || 'Gagal memperoleh tiket unggah.');
        return;
      }

      const uploadRes = await gasRequest<{ fileId: string; fileUrl: string; visibility: string }>(
        'file.upload',
        {
          entity,
          entityId,
          fileName: compressed.fileName,
          mimeType: compressed.mimeType,
          base64: compressed.base64,
          ticket: ticketRes.data.ticket
        },
        { idempotent: true }
      );

      if (uploadRes.status !== 'success' || uploadRes.code !== 'OK' || !uploadRes.data) {
        setStatus('error');
        setMsg(uploadRes.message || 'Gagal mengunggah file ke Drive.');
        return;
      }

      setStatus('done');
      setMsg('File berhasil diunggah dan ditautkan ke Google Drive.');
      onUploaded?.(uploadRes.data);
    } catch (err) {
      setStatus('error');
      setMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses gambar.');
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-dashed border-light-border-subtle dark:border-dark-border-subtle p-3.5 bg-light-base/60 dark:bg-dark-base/60">
      <label
        htmlFor={`drive-upload-${entity}-${entityId}`}
        className="flex items-center gap-2 text-xs font-semibold text-light-text-secondary dark:text-dark-text-secondary"
      >
        <UploadCloud className="w-4 h-4 text-light-primary dark:text-dark-primary" />
        {label}
      </label>

      <input
        id={`drive-upload-${entity}-${entityId}`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={status === 'compressing' || status === 'uploading'}
        onChange={(e) => {
          const f = e.target.files?.[0] || null;
          setSelectedFile(f);
          if (f) void executeUpload(f);
        }}
        className="block w-full min-h-[42px] text-sm rounded-lg border border-light-border-subtle dark:border-dark-border-subtle bg-light-surface dark:bg-dark-surface px-2.5 py-1.5"
      />

      <div className="flex items-center justify-between gap-2 text-xs">
        <span
          aria-live="polite"
          className={`flex items-center gap-1.5 ${
            status === 'error'
              ? 'text-on-status-cancelled font-medium'
              : status === 'done'
              ? 'text-on-status-deal font-medium'
              : 'text-light-text-secondary dark:text-dark-text-secondary'
          }`}
        >
          {(status === 'compressing' || status === 'uploading') && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {status === 'done' && <CheckCircle2 className="w-3.5 h-3.5" />}
          {msg}
        </span>

        {currentFileUrl && (
          <a
            href={currentFileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-light-primary dark:text-dark-primary hover:underline shrink-0"
          >
            Buka File <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {status === 'error' && selectedFile && (
        <button
          type="button"
          onClick={() => void executeUpload(selectedFile)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Unggah Ulang File Saja (RECOVERY)
        </button>
      )}
    </div>
  );
}
