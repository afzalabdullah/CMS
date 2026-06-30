'use client';

import { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { 
  FolderOpen, 
  X, 
  Loader2, 
  Upload, 
  Image as ImageIcon,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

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
      toast.error(err.message || 'Failed to fetch media');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    setUploading(true);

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

      toast.success('Uploaded to media library!');
      setSelectedFile(null);
      
      const fileInput = document.getElementById('picker-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      fetchMedia();
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Transition.Root show={true} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-2xl border border-slate-200 flex flex-col h-[80vh]">
                
                {/* Modal Header */}
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
                  <Dialog.Title className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-indigo-500" />
                    <span>Media Library Browser</span>
                  </Dialog.Title>
                  <button 
                    onClick={onClose} 
                    className="p-1 rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 flex-1 overflow-y-auto flex flex-col min-h-0 space-y-4">
                  {/* Quick Upload Panel */}
                  <form onSubmit={handleUpload} className="flex gap-2 items-center bg-slate-50 border border-slate-200/60 p-3 rounded-lg shrink-0 text-xs">
                    <span className="font-semibold text-slate-600 shrink-0">Quick Upload:</span>
                    <input 
                      id="picker-file-input"
                      type="file"
                      required
                      className="flex-1 min-w-0 px-2 py-1 bg-white border border-slate-200 rounded text-slate-800"
                      onChange={(e) => e.target.files && setSelectedFile(e.target.files[0])}
                    />
                    <button 
                      type="submit" 
                      disabled={uploading || !selectedFile}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded font-semibold transition-all cursor-pointer disabled:cursor-not-allowed shrink-0"
                    >
                      {uploading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>Upload</span>
                    </button>
                  </form>

                  {/* Media Grid scroll area */}
                  <div className="flex-1 overflow-y-auto min-h-0">
                    {loading ? (
                      <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span className="text-xs">Loading media assets...</span>
                      </div>
                    ) : files.length === 0 ? (
                      <p className="text-slate-400 text-xs text-center py-12">No assets uploaded yet.</p>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3.5">
                        {files.map((file) => {
                          const isImage = file.filetype.startsWith('image/');
                          return (
                            <div 
                              key={file.id} 
                              onClick={() => { onSelect(file.filepath); onClose(); }}
                              className="border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/10 rounded-lg p-2.5 aspect-square flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-150"
                            >
                              <div className="h-12 w-full flex items-center justify-center overflow-hidden">
                                {isImage ? (
                                  <img src={file.filepath} alt={file.filename} className="max-h-full max-w-full object-contain rounded" />
                                ) : (
                                  <FileText className="w-8 h-8 text-slate-400" />
                                )}
                              </div>
                              <span className="text-[9px] font-medium text-slate-500 w-full truncate mt-2" title={file.filename}>
                                {file.filename}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end shrink-0">
                  <button 
                    type="button" 
                    onClick={onClose} 
                    className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-sm font-medium transition-all cursor-pointer"
                  >
                    Close Browser
                  </button>
                </div>

              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
