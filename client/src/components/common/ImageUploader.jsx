import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ImagePlus, Loader2 } from 'lucide-react';
import { uploadApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploader({ folder = 'trips', label = 'Upload Photo (S3)', onUploaded }) {
  const { token } = useAuth();
  const inputRef = useRef(null);
  const [status, setStatus] = useState({ checked: false, configured: false });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    uploadApi
      .status()
      .then((res) => setStatus({ checked: true, configured: Boolean(res.configured) }))
      .catch(() => setStatus({ checked: true, configured: false }));
  }, []);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const presigned = await uploadApi.presign(token, {
        folder,
        contentType: file.type,
        fileSizeBytes: file.size,
      });

      const s3Res = await fetch(presigned.uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      });

      if (!s3Res.ok) {
        throw new Error(`Direct S3 upload failed with status ${s3Res.status}`);
      }

      await onUploaded?.({ url: presigned.fileUrl, s3Key: presigned.key });
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={!status.configured || uploading}
          className="sr-only"
          id={`s3-upload-${folder}`}
        />
        <label
          htmlFor={`s3-upload-${folder}`}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            !status.configured || uploading
              ? 'cursor-not-allowed border-sand-200 bg-sand-100 text-ink-500 opacity-60 dark:border-obsidian-800 dark:bg-obsidian-850'
              : 'border-sand-200 bg-sand-50 text-ink-900 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100'
          }`}
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
          )}
          {uploading ? 'Uploading to S3...' : label}
        </label>

        {status.checked && !status.configured ? (
          <span className="inline-flex items-center gap-1 text-[11px] text-ink-500 dark:text-sand-300">
            <AlertCircle className="h-3.5 w-3.5 text-saffron-600 dark:text-saffron-400" aria-hidden="true" />
            Set <code>AWS_S3_BUCKET</code> &amp; keys in <code>server/.env</code> to enable S3 upload
          </span>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}
