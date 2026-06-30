'use client';

import { useState, useEffect } from 'react';

interface MediaFile {
  id: string;
  filename: string;
  filepath: string;
  filetype: string;
  filesize: number;
  createdAt: string;
}

export default function MediaLibraryPage() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [uploading, setUploading] = useState(false);
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);

  useEffect(() => {
    fetchMediaFiles();
  }, []);

  const fetchMediaFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/media');
      if (!res.ok) throw new Error('Failed to load media files');
      const data = await res.json();
      setFiles(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileToUpload(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileToUpload) return;
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', fileToUpload);

    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to upload file');
      }

      setFileToUpload(null);
      // Reset file input
      const fileInput = document.getElementById('media-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      fetchMediaFiles();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this file permanently?')) return;
    try {
      const res = await fetch(`/api/media/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete file');
      fetchMediaFiles();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCopyLink = (path: string) => {
    const fullUrl = `${window.location.origin}${path}`;
    navigator.clipboard.writeText(fullUrl);
    alert('Full file URL copied to clipboard!');
  };

  return (
    <>
      <style jsx>{`
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .title {
          font-size: 1.75rem;
          color: var(--text);
        }

        .layout {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 40px;
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-md);
          padding: 32px;
        }

        .media-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 20px;
        }

        .media-item {
          background: var(--background-alt);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          aspect-ratio: 1;
          justify-content: center;
        }

        .preview-box {
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          overflow: hidden;
          width: 100%;
        }

        .preview-box img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          border-radius: 4px;
        }

        .file-name {
          font-size: 0.75rem;
          color: var(--text);
          margin-top: 8px;
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .btn-delete {
          position: absolute;
          top: 6px;
          right: 6px;
          background: transparent;
          border: none;
          color: var(--danger);
          cursor: pointer;
          font-size: 0.8rem;
        }

        .copy-badge {
          background: var(--primary-glow);
          color: var(--primary);
          font-size: 0.65rem;
          padding: 2px 6px;
          border-radius: 4px;
          cursor: pointer;
          margin-top: 6px;
          font-weight: 600;
        }

        @media (max-width: 1024px) {
          .layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="header">
        <h1 className="title">Media Library Storage</h1>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <div className="layout">
        {/* Media List */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>Stored Files & Previews</h2>
          
          {loading ? (
            <p style={{ color: 'var(--text-dim)' }}>Loading media files...</p>
          ) : files.length === 0 ? (
            <p style={{ color: 'var(--text-dim)' }}>No files uploaded yet.</p>
          ) : (
            <div className="media-grid">
              {files.map((file) => {
                const isImage = file.filetype.startsWith('image/');
                return (
                  <div key={file.id} className="media-item">
                    <button onClick={() => handleDelete(file.id)} className="btn-delete" title="Delete permanently">
                      ✕
                    </button>
                    
                    <div className="preview-box">
                      {isImage ? (
                        <img src={file.filepath} alt={file.filename} />
                      ) : (
                        <span>📄</span>
                      )}
                    </div>
                    
                    <span className="file-name" title={file.filename}>{file.filename}</span>
                    <span className="copy-badge" onClick={() => handleCopyLink(file.filepath)}>
                      🔗 Copy URL
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upload Form */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>➕ Upload New File</h2>
          <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Select File (Images, PDF, Docx up to 10MB)</label>
              <input
                id="media-file-input"
                type="file"
                required
                className="form-input"
                style={{ padding: '8px 16px' }}
                onChange={handleFileChange}
              />
            </div>

            <button type="submit" disabled={uploading || !fileToUpload} className="btn btn-primary" style={{ width: '100%' }}>
              {uploading ? 'Uploading File...' : 'Upload File to Library'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
