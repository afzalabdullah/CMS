'use client';

import { useState, useEffect } from 'react';

interface MediaFile {
  id: string;
  filename: string;
  filepath: string;
  filetype: string;
}

interface MediaPickerProps {
  onSelect: (filepath: string) => void;
  onClose: () => void;
}

export default function MediaPicker({ onSelect, onClose }: MediaPickerProps) {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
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

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to upload file');
      }

      setSelectedFile(null);
      const fileInput = document.getElementById('picker-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      fetchMedia();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="cms-modal-overlay" onClick={onClose}>
      <div className="cms-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cms-modal-header">
          <h3 className="cms-modal-title">Media Library</h3>
          <button onClick={onClose} className="cms-modal-close">✕</button>
        </div>

        {/* Body */}
        <div className="cms-modal-body">
          {error && (
            <div style={{
              padding: '10px 14px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              borderRadius: '8px',
              fontSize: '0.82rem',
              marginBottom: '16px',
            }}>{error}</div>
          )}

          {/* Upload */}
          <form onSubmit={handleUpload} style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
            background: '#f8fafc',
            padding: '12px 14px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            marginBottom: '20px',
          }}>
            <span style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600, whiteSpace: 'nowrap' }}>Upload:</span>
            <input
              id="picker-file-input"
              type="file"
              required
              style={{
                flex: 1,
                padding: '6px 10px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                color: '#0f172a',
                fontSize: '0.82rem',
              }}
              onChange={(e) => e.target.files && setSelectedFile(e.target.files[0])}
            />
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              style={{
                padding: '7px 14px',
                background: uploading ? '#a5b4fc' : '#6366f1',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: uploading ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
          </form>

          {/* Grid */}
          <div style={{ flex: 1, overflowY: 'auto', minHeight: '200px' }}>
            {loading ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '40px 0' }}>Loading media…</p>
            ) : files.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '40px 0' }}>No files found. Upload a file above.</p>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
                gap: '12px',
              }}>
                {files.map((file) => {
                  const isImage = file.filetype.startsWith('image/');
                  return (
                    <div
                      key={file.id}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '10px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        aspectRatio: '1',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                      onClick={() => { onSelect(file.filepath); onClose(); }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = '#6366f1';
                        (e.currentTarget as HTMLDivElement).style.background = '#eef2ff';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = '#e2e8f0';
                        (e.currentTarget as HTMLDivElement).style.background = '#f8fafc';
                      }}
                    >
                      <div style={{ height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', width: '100%' }}>
                        {isImage ? (
                          <img src={file.filepath} alt={file.filename} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '4px' }} />
                        ) : (
                          <span style={{ fontSize: '1.8rem' }}>📄</span>
                        )}
                      </div>
                      <span style={{
                        fontSize: '0.68rem',
                        color: '#64748b',
                        marginTop: '6px',
                        width: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }} title={file.filename}>{file.filename}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="cms-modal-footer">
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              background: '#ffffff',
              color: '#334155',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '0.82rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
