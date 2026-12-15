import React, { useMemo, useState } from 'react';
import { CloseIcon } from './icons/CloseIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface ExternalMediaModalProps {
  targetDir: string;
  onClose: () => void;
  onImported: () => void;
}

function extractDriveId(input: string): string | null {
  const trimmed = input.trim();
  const m1 = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1) return m1[1];
  const m2 = trimmed.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/);
  if (m2) return m2[1];
  const m3 = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (m3) return m3[1];
  return null;
}

function extractFolderId(input: string): string | null {
  const trimmed = input.trim();
  const m = trimmed.match(/drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) return trimmed;
  return null;
}

export const ExternalMediaModal: React.FC<ExternalMediaModalProps> = ({
  targetDir,
  onClose,
  onImported,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [filename, setFilename] = useState('');
  const [folderInput, setFolderInput] = useState('');
  const [folderFiles, setFolderFiles] = useState<any[]>([]);
  const [loadingFolder, setLoadingFolder] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const directUrl = useMemo(() => {
    const trimmed = urlInput.trim();
    if (!trimmed) return '';
    const driveId = extractDriveId(trimmed);
    return driveId ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600` : trimmed;
  }, [urlInput]);

  const handleCopy = () => {
    if (!directUrl) return;
    navigator.clipboard.writeText(directUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImport = async () => {
    if (!urlInput.trim()) return;
    setIsImporting(true);
    setError(null);
    try {
      const csrfMatch = document.cookie.match(/(?:^|;\s*)pageel_cms_csrf=([^;]+)/);
      const csrfToken = csrfMatch ? decodeURIComponent(csrfMatch[1]) : '';
      const res = await fetch('/api/proxy/drive-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'X-CMS-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify({
          url: urlInput.trim(),
          filename: filename.trim(),
          targetDir,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      onImported();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Import failed');
    } finally {
      setIsImporting(false);
    }
  };

  const handleBrowseFolder = async () => {
    const folderId = extractFolderId(folderInput);
    if (!folderId) {
      setError('Enter a valid Google Drive folder URL or ID.');
      return;
    }
    setLoadingFolder(true);
    setError(null);
    try {
      const res = await fetch(`/api/proxy/drive-import?folderId=${encodeURIComponent(folderId)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to list folder');
      setFolderFiles(data.files || []);
    } catch (err: any) {
      setError(err.message || 'Failed to list folder');
    } finally {
      setLoadingFolder(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl border border-notion-border w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
        <header className="px-5 py-4 border-b border-notion-border flex justify-between items-center">
          <h3 className="text-base font-semibold text-notion-text">
            Link URL / Google Drive Media
          </h3>
          <button
            onClick={onClose}
            className="text-notion-muted hover:text-notion-text p-1 rounded-sm hover:bg-notion-hover"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-2.5 text-xs bg-red-50 border border-red-200 text-red-700 rounded-sm">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-notion-text">
              Image URL or Google Drive Share Link
            </label>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://drive.google.com/file/d/.../view or https://..."
              className="w-full px-3 py-2 text-sm border border-notion-border rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue"
            />
          </div>

          {directUrl && (
            <div className="border border-notion-border rounded-sm p-3 bg-gray-50 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-notion-muted truncate">
                  Direct URL: {directUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs bg-white border border-notion-border rounded-sm hover:bg-gray-100 shrink-0"
                >
                  {copied ? (
                    <>
                      <CheckCircleIcon className="w-3.5 h-3.5 text-green-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <ClipboardIcon className="w-3.5 h-3.5" />
                      Copy URL
                    </>
                  )}
                </button>
              </div>
              <div className="h-40 flex items-center justify-center bg-white border border-notion-border rounded-sm overflow-hidden">
                <img
                  src={directUrl}
                  alt="Preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-notion-text">
              Filename when importing to {targetDir} (optional)
            </label>
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="e.g. office-photo.jpg"
              className="w-full px-3 py-2 text-sm border border-notion-border rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue"
            />
          </div>

          <div className="pt-2 border-t border-notion-border space-y-2">
            <label className="block text-xs font-medium text-notion-muted">
              Browse Shared Google Drive Folder (requires GOOGLE_DRIVE_API_KEY)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="flex-1 px-3 py-1.5 text-xs border border-notion-border rounded-sm focus:outline-none focus:ring-1 focus:ring-notion-blue"
              />
              <button
                type="button"
                onClick={handleBrowseFolder}
                disabled={loadingFolder}
                className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 border border-notion-border rounded-sm"
              >
                {loadingFolder ? 'Loading...' : 'Browse'}
              </button>
            </div>
            {folderFiles.length > 0 && (
              <div className="grid grid-cols-3 gap-2 pt-2 max-h-40 overflow-y-auto">
                {folderFiles.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setUrlInput(f.shareUrl);
                      setFilename(f.name);
                    }}
                    className="p-1.5 border border-notion-border rounded-sm hover:border-notion-blue text-left"
                  >
                    <img
                      src={f.thumbnailUrl}
                      alt={f.name}
                      className="w-full h-16 object-cover rounded-sm mb-1"
                    />
                    <p className="text-[11px] truncate text-notion-text">{f.name}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="px-5 py-3 border-t border-notion-border bg-gray-50 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs border border-notion-border rounded-sm bg-white hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={!urlInput.trim() || isImporting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-notion-blue hover:bg-blue-600 text-white rounded-sm disabled:opacity-50"
          >
            {isImporting && <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />}
            Import to Site Media
          </button>
        </footer>
      </div>
    </div>
  );
};
