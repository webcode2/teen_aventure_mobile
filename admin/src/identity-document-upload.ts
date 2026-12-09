import { applicantApi } from './api';

/** Matches the server limit for identity documents. */
export const MAX_IDENTITY_BYTES = 10 * 1024 * 1024;

/** Prefer direct storage upload, with the authenticated API as a CORS/network fallback. */
export async function uploadApplicantIdentityDocument(file: File): Promise<{ key: string }> {
  if (!file.size) throw new Error('Choose a file to upload.');
  if (file.size > MAX_IDENTITY_BYTES) throw new Error('Identity documents must be 10 MB or smaller.');
  const storage = await applicantApi<{ directUpload: boolean; ready: boolean; message?: string }>(
    '/api/church-applications/identity-doc/storage',
  );
  if (!storage.ready) throw new Error(storage.message || 'Identity document storage is not ready.');

  if (storage.directUpload) {
    const signed = await applicantApi<{ uploadUrl: string; publicUrl: string; headers: Record<string, string> }>(
      '/api/church-applications/identity-doc/presign',
      { method: 'POST', body: JSON.stringify({ filename: file.name || 'identity.bin', contentType: file.type, size: file.size }) },
    );
    let uploaded = false;
    try {
      const response = await fetch(signed.uploadUrl, { method: 'PUT', headers: signed.headers, body: file });
      uploaded = response.ok;
    } catch {
      // Browsers reject blocked CORS preflights and network failures before a response exists.
    }
    if (uploaded) {
      // Registration errors must remain errors rather than uploading a second document.
      return applicantApi<{ key: string }>('/api/church-applications/identity-doc/complete', {
        method: 'POST', body: JSON.stringify({ url: signed.publicUrl }),
      });
    }
  }

  const body = new FormData();
  body.append('file', file);
  return applicantApi<{ key: string }>('/api/church-applications/identity-doc', { method: 'POST', body });
}
