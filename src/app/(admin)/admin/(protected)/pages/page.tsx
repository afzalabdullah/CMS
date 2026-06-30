'use client';

import { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { toast } from 'sonner';
import { 
  Plus, 
  Trash2, 
  Settings, 
  Loader2, 
  FileText, 
  X,
  ArrowUp,
  ArrowDown,
  Edit2,
  Image as ImageIcon,
  Type,
  Box,
  Link2,
  Search,
  Check,
  Eye,
  Sliders,
  ChevronDown
} from 'lucide-react';
import MediaPicker from '@/components/admin/MediaPicker';

interface Page {
  id: string;
  title: string;
  slug: string;
  bannerImage: string | null;
  content: string;
  type: string;
  status: 'DRAFT' | 'PUBLISHED';
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
}

interface Block {
  id: string;
  type: 'CONTAINER' | 'TEXT' | 'IMAGE' | 'BUTTON';
  content: string;
  styles: {
    paddingTop: number;
    paddingBottom: number;
    marginTop: number;
    marginBottom: number;
    textAlign: 'left' | 'center' | 'right';
    shadow: 'none' | 'sm' | 'md' | 'lg' | 'glow';
    hoverEffect: 'none' | 'lift' | 'grow' | 'glow';
    backgroundColor: string;
    textColor: string;
  };
  action: {
    type: 'LINK' | 'ALERT' | 'NONE';
    value: string;
  };
}

export default function PagesAdminPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Editor states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  
  // block builder states
  const [useBlockBuilder, setUseBlockBuilder] = useState(false);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [activeEditingBlockId, setActiveEditingBlockId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  // Media Picker states
  const [isBannerPickerOpen, setIsBannerPickerOpen] = useState(false);
  const [activeBlockImagePickerId, setActiveBlockImagePickerId] = useState<string | null>(null);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pages');
      if (!res.ok) throw new Error('Failed to fetch pages');
      const data = await res.json();
      setPages(data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to fetch pages');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setBannerImage('');
    setContent('');
    setStatus('DRAFT');
    setSeoTitle('');
    setSeoDescription('');
    setSeoKeywords('');
    setUseBlockBuilder(false);
    setBlocks([]);
    setActiveEditingBlockId(null);
    setIsFormOpen(true);
  };

  const handleEdit = (page: Page) => {
    setEditingId(page.id);
    setTitle(page.title);
    setSlug(page.slug);
    setBannerImage(page.bannerImage || '');
    setStatus(page.status);
    setSeoTitle(page.seoTitle || '');
    setSeoDescription(page.seoDescription || '');
    setSeoKeywords(page.seoKeywords || '');

    // Detect if content is visual builder JSON
    if (page.content && page.content.trim().startsWith('[')) {
      try {
        const parsed = JSON.parse(page.content);
        setBlocks(parsed);
        setUseBlockBuilder(true);
        setContent('');
      } catch (e) {
        // Fallback to classic editor
        setContent(page.content);
        setUseBlockBuilder(false);
        setBlocks([]);
      }
    } else {
      setContent(page.content);
      setUseBlockBuilder(false);
      setBlocks([]);
    }
    setActiveEditingBlockId(null);
    setIsFormOpen(true);
  };

  const handleAddBlock = (type: 'CONTAINER' | 'TEXT' | 'IMAGE' | 'BUTTON') => {
    const newBlock: Block = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      content: type === 'TEXT' 
        ? '<h2>Visual Heading Block</h2><p>Double-click to write details here...</p>' 
        : type === 'BUTTON' 
        ? 'Get Started Now' 
        : type === 'IMAGE' 
        ? '/uploads/placeholder.jpg' 
        : '<p>Container block workspace</p>',
      styles: {
        paddingTop: 24,
        paddingBottom: 24,
        marginTop: 0,
        marginBottom: 16,
        textAlign: 'center',
        shadow: 'none',
        hoverEffect: 'none',
        backgroundColor: type === 'CONTAINER' ? '#1f2937' : 'transparent',
        textColor: type === 'CONTAINER' ? '#ffffff' : '#0f172a',
      },
      action: {
        type: 'NONE',
        value: '',
      },
    };
    setBlocks([...blocks, newBlock]);
    setActiveEditingBlockId(newBlock.id);
  };

  const handleMoveBlock = (index: number, direction: 'UP' | 'DOWN') => {
    const nextIndex = direction === 'UP' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= blocks.length) return;

    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[nextIndex];
    newBlocks[nextIndex] = temp;
    setBlocks(newBlocks);
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
    if (activeEditingBlockId === id) setActiveEditingBlockId(null);
  };

  const handleUpdateBlockStyles = (id: string, styleField: string, value: any) => {
    setBlocks(blocks.map(b => {
      if (b.id !== id) return b;
      return {
        ...b,
        styles: {
          ...b.styles,
          [styleField]: value
        }
      };
    }));
  };

  const handleUpdateBlockAction = (id: string, actionField: string, value: any) => {
    setBlocks(blocks.map(b => {
      if (b.id !== id) return b;
      return {
        ...b,
        action: {
          ...b.action,
          [actionField]: value
        }
      };
    }));
  };

  const handleUpdateBlockContent = (id: string, text: string) => {
    setBlocks(blocks.map(b => {
      if (b.id !== id) return b;
      return {
        ...b,
        content: text
      };
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const finalContent = useBlockBuilder ? JSON.stringify(blocks) : content;

    const payload = {
      title,
      slug,
      bannerImage: bannerImage || null,
      content: finalContent,
      status,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      seoKeywords: seoKeywords || null,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/pages/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/pages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save page');
      }

      toast.success(editingId ? 'Page updated successfully!' : 'Page created successfully!');
      setIsFormOpen(false);
      fetchPages();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save page');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this page?')) return;
    try {
      const res = await fetch(`/api/pages/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete page');
      toast.success('Page deleted successfully');
      fetchPages();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete page');
    }
  };

  const activeBlock = blocks.find((b) => b.id === activeEditingBlockId);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Page Builder</h1>
            <p className="text-sm text-slate-500 mt-0.5">Edit web layouts, SEO configurations, and block structures.</p>
          </div>
        </div>
        <div>
          <button 
            onClick={handleCreateNew} 
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Page</span>
          </button>
        </div>
      </div>

      {/* Pages Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            <span className="text-sm font-medium">Loading pages...</span>
          </div>
        ) : pages.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <FileText className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-medium">No custom pages created yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Page Title</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">URL Route</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pages.map((page) => (
                  <tr key={page.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{page.title}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                      {page.slug === 'index' ? '/' : `/${page.slug}`}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                        page.content.trim().startsWith('[')
                          ? 'bg-purple-50 text-purple-600 border-purple-100'
                          : 'bg-blue-50 text-blue-600 border-blue-100'
                      }`}>
                        {page.content.trim().startsWith('[') ? 'Visual Blocks' : 'Classic Content'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                        page.status === 'PUBLISHED' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : 'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {page.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(page)} 
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Configure</span>
                        </button>
                        <button 
                          onClick={() => handleDeletePage(page.id)} 
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100/80 border border-rose-100 text-rose-600 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Editor Fullscreen Headless Modal */}
      <Transition.Root show={isFormOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={setIsFormOpen}>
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
            <div className="flex min-h-full items-center justify-center p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full h-screen max-w-full bg-white flex flex-col transform overflow-hidden transition-all text-left">
                  {/* Modal Header */}
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between shadow-sm shrink-0">
                    <Dialog.Title className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-indigo-500" />
                      <span>{editingId ? `Configure Page Layout: ${title}` : 'Design New Web Page'}</span>
                    </Dialog.Title>
                    <button 
                      onClick={() => setIsFormOpen(false)} 
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer border border-transparent hover:border-slate-300"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Modal Content Scroll Area */}
                  <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
                      
                      {/* Left 3 Columns: Editor */}
                      <div className="xl:col-span-3 space-y-6">
                        {/* Title & Slug */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-700">Page Title *</label>
                            <input 
                              type="text" 
                              required 
                              placeholder="Our Services Vertical"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                              value={title} 
                              onChange={(e) => setTitle(e.target.value)} 
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-700">Slug (URL path keyword) *</label>
                            <input 
                              type="text" 
                              required 
                              placeholder="our-services-vertical"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono" 
                              value={slug} 
                              onChange={(e) => setSlug(e.target.value)} 
                            />
                          </div>
                        </div>

                        {/* Editor Mode Selector */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-sm font-bold text-slate-900">Page Content Layout Mode</h3>
                            <div className="flex gap-2">
                              <button 
                                type="button"
                                onClick={() => setUseBlockBuilder(false)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                  !useBlockBuilder 
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-700'
                                }`}
                              >
                                Classic Editor (HTML support)
                              </button>
                              <button 
                                type="button"
                                onClick={() => setUseBlockBuilder(true)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                  useBlockBuilder 
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-700'
                                }`}
                              >
                                Visual Block Builder
                              </button>
                            </div>
                          </div>

                          {/* Content Inputs rendering */}
                          {!useBlockBuilder ? (
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-semibold text-slate-700">Full Content Markup (HTML supported)</label>
                              <textarea 
                                placeholder="<h1>Welcome</h1><p>Write raw HTML page contents here...</p>"
                                className="w-full min-h-[380px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono" 
                                value={content} 
                                onChange={(e) => setContent(e.target.value)} 
                              />
                            </div>
                          ) : (
                            /* WordPress Style Visual Block Builder */
                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                              {/* Left Panel: Block Elements Controls */}
                              <div className="space-y-4 lg:col-span-1 bg-slate-50 border border-slate-200 rounded-xl p-4">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Append Blocks</span>
                                <div className="grid grid-cols-2 gap-2">
                                  <button 
                                    type="button" 
                                    onClick={() => handleAddBlock('TEXT')}
                                    className="flex flex-col items-center gap-2 p-3 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20 rounded-lg text-slate-700 hover:text-indigo-600 transition-all cursor-pointer shadow-sm text-center"
                                  >
                                    <Type className="w-4 h-4" />
                                    <span className="text-[10px] font-semibold">Heading & Text</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleAddBlock('IMAGE')}
                                    className="flex flex-col items-center gap-2 p-3 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20 rounded-lg text-slate-700 hover:text-indigo-600 transition-all cursor-pointer shadow-sm text-center"
                                  >
                                    <ImageIcon className="w-4 h-4" />
                                    <span className="text-[10px] font-semibold">Image Element</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleAddBlock('BUTTON')}
                                    className="flex flex-col items-center gap-2 p-3 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20 rounded-lg text-slate-700 hover:text-indigo-600 transition-all cursor-pointer shadow-sm text-center"
                                  >
                                    <Link2 className="w-4 h-4" />
                                    <span className="text-[10px] font-semibold">CTA Button</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleAddBlock('CONTAINER')}
                                    className="flex flex-col items-center gap-2 p-3 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20 rounded-lg text-slate-700 hover:text-indigo-600 transition-all cursor-pointer shadow-sm text-center"
                                  >
                                    <Box className="w-4 h-4" />
                                    <span className="text-[10px] font-semibold">Container Box</span>
                                  </button>
                                </div>

                                {/* Style settings of active block element */}
                                {activeBlock ? (
                                  <div className="border-t border-slate-200 pt-4 mt-4 space-y-4">
                                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                      <Sliders className="w-3.5 h-3.5 text-indigo-500" />
                                      <span>Configure Block styles</span>
                                    </div>

                                    {/* Content Input depending on block type */}
                                    <div className="flex flex-col gap-1.5">
                                      <label className="text-[10px] font-semibold text-slate-600 uppercase">Block Content</label>
                                      {activeBlock.type === 'IMAGE' ? (
                                        <div className="flex gap-2">
                                          <input 
                                            type="text" 
                                            className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none" 
                                            value={activeBlock.content}
                                            onChange={(e) => handleUpdateBlockContent(activeBlock.id, e.target.value)} 
                                          />
                                          <button 
                                            type="button" 
                                            onClick={() => setActiveBlockImagePickerId(activeBlock.id)}
                                            className="px-2 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-[10px] font-semibold transition-all cursor-pointer shrink-0"
                                          >
                                            Browse
                                          </button>
                                        </div>
                                      ) : (
                                        <textarea 
                                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none min-h-[60px]" 
                                          value={activeBlock.content}
                                          onChange={(e) => handleUpdateBlockContent(activeBlock.id, e.target.value)}
                                        />
                                      )}
                                    </div>

                                    {/* Background & Text Colors */}
                                    <div className="grid grid-cols-2 gap-3">
                                      <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-semibold text-slate-600 uppercase">Bg Color</label>
                                        <input 
                                          type="text" 
                                          placeholder="transparent"
                                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none font-mono"
                                          value={activeBlock.styles.backgroundColor}
                                          onChange={(e) => handleUpdateBlockStyles(activeBlock.id, 'backgroundColor', e.target.value)}
                                        />
                                      </div>

                                      <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-semibold text-slate-600 uppercase">Text Color</label>
                                        <input 
                                          type="text" 
                                          placeholder="#000000"
                                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none font-mono"
                                          value={activeBlock.styles.textColor}
                                          onChange={(e) => handleUpdateBlockStyles(activeBlock.id, 'textColor', e.target.value)}
                                        />
                                      </div>
                                    </div>

                                    {/* Action link triggers (ONLY for Image/Button elements) */}
                                    {(activeBlock.type === 'IMAGE' || activeBlock.type === 'BUTTON') && (
                                      <div className="space-y-3 border-t border-slate-200/50 pt-3">
                                        <div className="flex flex-col gap-1.5">
                                          <label className="text-[10px] font-semibold text-slate-600 uppercase">Click Trigger Type</label>
                                          <select 
                                            className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
                                            value={activeBlock.action.type}
                                            onChange={(e) => handleUpdateBlockAction(activeBlock.id, 'type', e.target.value)}
                                          >
                                            <option value="NONE">None</option>
                                            <option value="LINK">Redirect URL</option>
                                            <option value="ALERT">Alert Box</option>
                                          </select>
                                        </div>

                                        {activeBlock.action.type !== 'NONE' && (
                                          <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-semibold text-slate-600 uppercase">Trigger Value</label>
                                            <input 
                                              type="text" 
                                              placeholder={activeBlock.action.type === 'LINK' ? '/contact' : 'Hello visitor!'}
                                              className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
                                              value={activeBlock.action.value}
                                              onChange={(e) => handleUpdateBlockAction(activeBlock.id, 'value', e.target.value)}
                                            />
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {/* Padding / Margin Margins */}
                                    <div className="space-y-2 border-t border-slate-200/50 pt-3">
                                      <div className="flex justify-between items-center text-[10px] font-semibold text-slate-600">
                                        <span>Padding Top: {activeBlock.styles.paddingTop}px</span>
                                        <input 
                                          type="range" min="0" max="100" step="4" className="w-24 accent-indigo-600"
                                          value={activeBlock.styles.paddingTop}
                                          onChange={(e) => handleUpdateBlockStyles(activeBlock.id, 'paddingTop', Number(e.target.value))}
                                        />
                                      </div>
                                      <div className="flex justify-between items-center text-[10px] font-semibold text-slate-600">
                                        <span>Padding Bottom: {activeBlock.styles.paddingBottom}px</span>
                                        <input 
                                          type="range" min="0" max="100" step="4" className="w-24 accent-indigo-600"
                                          value={activeBlock.styles.paddingBottom}
                                          onChange={(e) => handleUpdateBlockStyles(activeBlock.id, 'paddingBottom', Number(e.target.value))}
                                        />
                                      </div>
                                      <div className="flex justify-between items-center text-[10px] font-semibold text-slate-600">
                                        <span>Margin Bottom: {activeBlock.styles.marginBottom}px</span>
                                        <input 
                                          type="range" min="0" max="100" step="4" className="w-24 accent-indigo-600"
                                          value={activeBlock.styles.marginBottom}
                                          onChange={(e) => handleUpdateBlockStyles(activeBlock.id, 'marginBottom', Number(e.target.value))}
                                        />
                                      </div>
                                    </div>

                                    {/* Align, Hover & Shadow */}
                                    <div className="space-y-3 border-t border-slate-200/50 pt-3 text-[10px] font-semibold text-slate-600">
                                      <div className="flex flex-col gap-1">
                                        <span>Text Align</span>
                                        <div className="flex border border-slate-200 rounded-lg overflow-hidden">
                                          {(['left', 'center', 'right'] as const).map((a) => (
                                            <button 
                                              key={a} type="button" 
                                              onClick={() => handleUpdateBlockStyles(activeBlock.id, 'textAlign', a)}
                                              className={`flex-1 py-1 text-center font-bold capitalize transition-colors ${
                                                activeBlock.styles.textAlign === a ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-slate-100 text-slate-600'
                                              }`}
                                            >
                                              {a}
                                            </button>
                                          ))}
                                        </div>
                                      </div>

                                      <div className="flex flex-col gap-1">
                                        <span>Hover Animation</span>
                                        <select 
                                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
                                          value={activeBlock.styles.hoverEffect}
                                          onChange={(e) => handleUpdateBlockStyles(activeBlock.id, 'hoverEffect', e.target.value)}
                                        >
                                          <option value="none">None</option>
                                          <option value="lift">Lift Up</option>
                                          <option value="grow">Grow Scale</option>
                                          <option value="glow">Pulse Glow</option>
                                        </select>
                                      </div>

                                      <div className="flex flex-col gap-1">
                                        <span>Shadow Depth</span>
                                        <select 
                                          className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none"
                                          value={activeBlock.styles.shadow}
                                          onChange={(e) => handleUpdateBlockStyles(activeBlock.id, 'shadow', e.target.value)}
                                        >
                                          <option value="none">None</option>
                                          <option value="sm">Small Shadow</option>
                                          <option value="md">Medium Shadow</option>
                                          <option value="lg">Large Shadow</option>
                                          <option value="glow">Neon Glow</option>
                                        </select>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="text-center py-6 text-xs text-slate-400">
                                    Click any element inside the center canvas workspace to configure details here.
                                  </div>
                                )}
                              </div>

                              {/* Center Canvas Layout Workspace */}
                              <div className="lg:col-span-3 space-y-4">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Visual Canvas Workspace</span>
                                
                                {blocks.length === 0 ? (
                                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-16 text-center text-slate-400">
                                    Canvas empty. Click the blocks in the left panel to compose page elements.
                                  </div>
                                ) : (
                                  <div className="space-y-4 bg-slate-100 p-4 border border-slate-200 rounded-xl min-h-[400px]">
                                    {blocks.map((block, index) => {
                                      const isEditing = block.id === activeEditingBlockId;
                                      return (
                                        <div 
                                          key={block.id}
                                          onClick={() => setActiveEditingBlockId(block.id)}
                                          className={`relative border rounded-lg bg-white p-4 transition-all ${
                                            isEditing 
                                              ? 'ring-2 ring-indigo-500 border-transparent shadow-md' 
                                              : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                                          }`}
                                        >
                                          {/* Block Actions Bar */}
                                          <div className="absolute -top-3 right-4 flex items-center bg-white border border-slate-200 rounded-md shadow-sm divide-x divide-slate-100 text-[10px] font-medium text-slate-500 overflow-hidden">
                                            <span className="px-2 py-0.5 bg-slate-50 text-indigo-700 font-bold tracking-wider text-[8px] uppercase shrink-0">
                                              {block.type}
                                            </span>
                                            <button 
                                              type="button" 
                                              onClick={() => handleMoveBlock(index, 'UP')}
                                              className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-700 cursor-pointer"
                                            >
                                              <ArrowUp className="w-3 h-3" />
                                            </button>
                                            <button 
                                              type="button" 
                                              onClick={() => handleMoveBlock(index, 'DOWN')}
                                              className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-700 cursor-pointer"
                                            >
                                              <ArrowDown className="w-3 h-3" />
                                            </button>
                                            <button 
                                              type="button" 
                                              onClick={() => handleDeleteBlock(block.id)}
                                              className="p-1 hover:bg-rose-50 text-rose-500 cursor-pointer"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>

                                          {/* Render Preview on Canvas */}
                                          <div className="pt-2 text-center">
                                            {block.type === 'CONTAINER' && (
                                              <div className="p-3 bg-slate-900 text-white rounded text-xs">
                                                Container Block
                                              </div>
                                            )}
                                            {block.type === 'TEXT' && (
                                              <div 
                                                className="text-sm prose prose-slate max-w-none text-left" 
                                                dangerouslySetInnerHTML={{ __html: block.content }}
                                              />
                                            )}
                                            {block.type === 'IMAGE' && (
                                              <div className="flex justify-center">
                                                <img src={block.content} alt="Block preview" className="max-h-[140px] rounded border border-slate-200 object-contain bg-slate-50 p-1" />
                                              </div>
                                            )}
                                            {block.type === 'BUTTON' && (
                                              <button type="button" className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded">
                                                {block.content}
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right 1 Column: Metadata Options Side Bar */}
                      <div className="space-y-6">
                        {/* Page Properties settings */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">Page Settings</h3>
                          
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-700">Display Status</label>
                            <select 
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                              value={status} 
                              onChange={(e) => setStatus(e.target.value as any)}
                            >
                              <option value="DRAFT">Draft</option>
                              <option value="PUBLISHED">Published</option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-700">Banner Background Graphic</label>
                            <div className="flex gap-2">
                              <input 
                                type="text" 
                                placeholder="/uploads/hero.jpg"
                                className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                                value={bannerImage} 
                                onChange={(e) => setBannerImage(e.target.value)} 
                              />
                              <button 
                                type="button" 
                                onClick={() => setIsBannerPickerOpen(true)}
                                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer"
                              >
                                Browse
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Search SEO properties settings */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                            <Search className="w-4 h-4 text-indigo-500" />
                            <span>SEO Custom settings</span>
                          </h3>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-700">SEO Custom Title</label>
                            <input 
                              type="text" 
                              placeholder="Our Services | Apex"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                              value={seoTitle} 
                              onChange={(e) => setSeoTitle(e.target.value)} 
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-700">SEO Keywords (comma separated)</label>
                            <input 
                              type="text" 
                              placeholder="logistics, shipping, solutions"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                              value={seoKeywords} 
                              onChange={(e) => setSeoKeywords(e.target.value)} 
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-slate-700">SEO Custom Description</label>
                            <textarea 
                              placeholder="Explore details of integrated services verticals..."
                              className="w-full min-h-[80px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                              value={seoDescription} 
                              onChange={(e) => setSeoDescription(e.target.value)} 
                            />
                          </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="space-y-3">
                          <button 
                            type="submit" 
                            disabled={submitting}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
                          >
                            {submitting ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Saving Web Layout...</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-4 h-4" />
                                <span>Save Configurations</span>
                              </>
                            )}
                          </button>
                          
                          <button 
                            type="button" 
                            onClick={() => setIsFormOpen(false)}
                            className="w-full py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-all cursor-pointer text-center"
                          >
                            Cancel
                          </button>
                        </div>

                      </div>
                    </form>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Shared Media pickers modals */}
      {isBannerPickerOpen && (
        <MediaPicker 
          onSelect={(url) => setBannerImage(url)} 
          onClose={() => setIsBannerPickerOpen(false)} 
        />
      )}

      {activeBlockImagePickerId !== null && (
        <MediaPicker 
          onSelect={(url) => handleUpdateBlockContent(activeBlockImagePickerId, url)} 
          onClose={() => setActiveBlockImagePickerId(null)} 
        />
      )}
    </div>
  );
}
