'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Plus, 
  Trash2, 
  Loader2, 
  Image as ImageIcon, 
  FileText, 
  Link2,
  FolderOpen
} from 'lucide-react';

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
      toast.error(err.message || 'Failed to load media files');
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

      toast.success('File uploaded successfully!');
      setFileToUpload(null);
      
      const fileInput = document.getElementById('media-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      fetchMediaFiles();
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this file permanently?')) return;
    try {
      const res = await fetch(`/api/media/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete file');
      toast.success('File deleted permanently');
      fetchMediaFiles();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete file');
    }
  };

  const handleCopyLink = (path: string) => {
    const fullUrl = `${window.location.origin}${path}`;
    navigator.clipboard.writeText(fullUrl);
    toast.success('File URL copied to clipboard!');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
          <FolderOpen className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Media Library Storage</h1>
          <p className="text-sm text-slate-500 mt-0.5">Browse and upload media files, documents, and promotional graphic banners.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Left: Media Grid */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Stored Files & Previews</h2>
          
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              <span className="text-xs font-medium">Loading media...</span>
            </div>
          ) : files.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-10">No files uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {files.map((file) => {
                const isImage = file.filetype.startsWith('image/');
                return (
                  <div 
                    key={file.id} 
                    className="relative group bg-slate-50 hover:bg-slate-100/50 border border-slate-200 rounded-lg p-3 aspect-square flex flex-col items-center justify-center transition-all duration-200"
                  >
                    {/* Floating Delete */}
                    <button 
                      onClick={() => handleDelete(file.id)} 
                      className="absolute top-2 right-2 p-1.5 bg-white hover:bg-rose-50 border border-slate-100 hover:border-rose-200 rounded-md text-rose-500 hover:text-rose-600 shadow-sm opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      title="Delete permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    
                    {/* Preview box */}
                    <div className="h-16 w-full flex items-center justify-center overflow-hidden">
                      {isImage ? (
                        <img src={file.filepath} alt={file.filename} className="max-h-full max-w-full object-contain rounded" />
                      ) : (
                        <FileText className="w-10 h-10 text-slate-400" />
                      )}
                    </div>
                    
                    {/* Filename */}
                    <span className="text-[10px] font-medium text-slate-700 w-full truncate text-center mt-3" title={file.filename}>
                      {file.filename}
                    </span>
                    
                    {/* Copy Link Badge */}
                    <button
                      onClick={() => handleCopyLink(file.filepath)}
                      className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-[10px] text-indigo-600 rounded font-semibold transition-all cursor-pointer shadow-sm"
                    >
                      <Link2 className="w-3 h-3" />
                      <span>Copy URL</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Upload Form */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Upload New File</h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Select File (Images, PDF, Docx up to 10MB)</label>
              <input
                id="media-file-input"
                type="file"
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                onChange={handleFileChange}
              />
            </div>

            <button 
              type="submit" 
              disabled={uploading || !fileToUpload} 
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading File...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Upload File to Library</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
