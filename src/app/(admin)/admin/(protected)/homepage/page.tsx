'use client';

import { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { toast } from 'sonner';
import { 
  Plus, 
  Trash2, 
  Settings, 
  Loader2, 
  Home, 
  X,
  Layers,
  BarChart2,
  Users,
  Eye,
  EyeOff
} from 'lucide-react';
import MediaPicker from '@/components/admin/MediaPicker';

interface HomepageSection {
  id: string;
  sectionKey: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  image: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  order: number;
  isActive: boolean;
}

interface HeroSlide {
  id: string;
  mediaType: 'image' | 'video';
  src: string;
  title: string;
  subtitle: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  overlay: 'light' | 'medium' | 'dark';
}

interface StatCounter {
  id: string;
  label: string;
  value: string;
  icon: string | null;
  order: number;
  isActive: boolean;
}

const emptyHeroSlide = (): HeroSlide => ({
  id: crypto.randomUUID(),
  mediaType: 'image',
  src: '',
  title: '',
  subtitle: '',
  description: '',
  buttonText: '',
  buttonLink: '',
  overlay: 'medium',
});

function parseHeroSlides(section: HomepageSection): HeroSlide[] {
  if (section.image) {
    try {
      const parsed = JSON.parse(section.image);
      if (Array.isArray(parsed)) {
        return parsed.map((slide, index) => ({
          id: slide.id || `hero-${index}`,
          mediaType: slide.mediaType === 'video' ? 'video' : 'image',
          src: slide.src || '',
          title: slide.title || '',
          subtitle: slide.subtitle || '',
          description: slide.description || '',
          buttonText: slide.buttonText || '',
          buttonLink: slide.buttonLink || '',
          overlay: slide.overlay === 'light' || slide.overlay === 'dark' ? slide.overlay : 'medium',
        }));
      }
    } catch {
      // Existing values may be plain image URLs.
    }
  }

  return [{
    id: 'hero-default',
    mediaType: section.image && /\.(mp4|webm|ogg)$/i.test(section.image) ? 'video' : 'image',
    src: section.image || '',
    title: section.title || '',
    subtitle: section.subtitle || '',
    description: section.description || '',
    buttonText: section.buttonText || '',
    buttonLink: section.buttonLink || '',
    overlay: 'medium',
  }];
}

interface Partner {
  id: string;
  name: string;
  logoUrl: string;
  order: number;
  isActive: boolean;
}

export default function HomepageBuilderPage() {
  const [activeTab, setActiveTab] = useState<'SECTIONS' | 'STATS' | 'PARTNERS'>('SECTIONS');
  
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [stats, setStats] = useState<StatCounter[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  // Form editing states
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);
  
  // Stats form states
  const [editingStatId, setEditingStatId] = useState<string | null>(null);
  const [statLabel, setStatLabel] = useState('');
  const [statValue, setStatValue] = useState('');
  
  // Partners states
  const [partnerName, setPartnerName] = useState('');
  const [partnerLogo, setPartnerLogo] = useState('');

  const [submitting, setSubmitting] = useState(false);

  // Media Picker states
  const [isPartnerPickerOpen, setIsPartnerPickerOpen] = useState(false);
  const [isSectionPickerOpen, setIsSectionPickerOpen] = useState(false);
  const [heroSlideMediaIndex, setHeroSlideMediaIndex] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetch('/api/admin/homepage')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load homepage elements');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        setSections(data.sections || []);
        setStats(data.stats || []);
        setPartners(data.partners || []);
      })
      .catch((err: unknown) => {
        if (isMounted) toast.error(err instanceof Error ? err.message : 'Failed to fetch homepage data');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const fetchHomepageData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/homepage');
      if (!res.ok) throw new Error('Failed to load homepage elements');
      const data = await res.json();
      setSections(data.sections || []);
      setStats(data.stats || []);
      setPartners(data.partners || []);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to fetch homepage data');
    } finally {
      setLoading(false);
    }
  };

  // Section Save handler
  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection) return;
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingSection),
      });

      if (!res.ok) throw new Error('Failed to save section content');
      toast.success('Section configured successfully!');
      setEditingSection(null);
      fetchHomepageData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save section');
    } finally {
      setSubmitting(false);
    }
  };

  // Section status toggle handler
  const handleSectionToggle = async (section: HomepageSection) => {
    const nextStatus = !section.isActive;
    try {
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...section, isActive: nextStatus }),
      });

      if (!res.ok) throw new Error('Failed to toggle status');
      toast.success(nextStatus ? 'Section enabled on landing page' : 'Section disabled on landing page');
      setSections(
        sections.map((s) => (s.id === section.id ? { ...s, isActive: nextStatus } : s))
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle status');
    }
  };

  // Stats Save handler
  const handleSaveStat = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      label: statLabel,
      value: statValue,
      icon: '📊',
      isActive: true,
      order: 0,
    };

    try {
      let res;
      if (editingStatId) {
        res = await fetch(`/api/admin/homepage/stats`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingStatId, ...payload }),
        });
      } else {
        res = await fetch(`/api/admin/homepage/stats`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error('Failed to save stat counter');
      toast.success(editingStatId ? 'Stat updated' : 'Stat counter added');
      setEditingStatId(null);
      setStatLabel('');
      setStatValue('');
      fetchHomepageData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save stat');
    } finally {
      setSubmitting(false);
    }
  };

  // Stats delete handler
  const handleDeleteStat = async (id: string) => {
    if (!confirm('Are you sure you want to delete this stat?')) return;
    try {
      const res = await fetch(`/api/admin/homepage/stats?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete stat counter');
      toast.success('Stat counter deleted');
      fetchHomepageData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete stat');
    }
  };

  // Partners Save handler
  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      name: partnerName,
      logoUrl: partnerLogo,
      isActive: true,
      order: 0,
    };

    try {
      const res = await fetch(`/api/admin/homepage/partners`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to add client partner logo');
      toast.success('Partner logo added successfully');
      setPartnerName('');
      setPartnerLogo('');
      fetchHomepageData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save partner logo');
    } finally {
      setSubmitting(false);
    }
  };

  // Partner delete handler
  const handleDeletePartner = async (id: string) => {
    if (!confirm('Are you sure you want to delete this partner logo?')) return;
    try {
      const res = await fetch(`/api/admin/homepage/partners?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete partner logo');
      toast.success('Partner logo deleted');
      fetchHomepageData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete partner logo');
    }
  };

  const heroSlides = editingSection?.sectionKey === 'HERO' ? parseHeroSlides(editingSection) : [];

  const setHeroSlides = (slides: HeroSlide[]) => {
    if (!editingSection) return;
    const firstSlide = slides[0];
    setEditingSection({
      ...editingSection,
      title: firstSlide?.title || editingSection.title,
      subtitle: firstSlide?.subtitle || editingSection.subtitle,
      description: firstSlide?.description || editingSection.description,
      buttonText: firstSlide?.buttonText || editingSection.buttonText,
      buttonLink: firstSlide?.buttonLink || editingSection.buttonLink,
      image: JSON.stringify(slides),
    });
  };

  const updateHeroSlide = <K extends keyof HeroSlide>(index: number, field: K, value: HeroSlide[K]) => {
    const nextSlides = heroSlides.map((slide, slideIndex) => (
      slideIndex === index ? { ...slide, [field]: value } : slide
    ));
    setHeroSlides(nextSlides);
  };

  const addHeroSlide = () => {
    setHeroSlides([...heroSlides, emptyHeroSlide()]);
  };

  const removeHeroSlide = (index: number) => {
    const nextSlides = heroSlides.filter((_, slideIndex) => slideIndex !== index);
    setHeroSlides(nextSlides.length > 0 ? nextSlides : [emptyHeroSlide()]);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
          <Home className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Homepage Builder Console</h1>
          <p className="text-sm text-slate-500 mt-0.5">Build sections, partner graphics, and stats counters for the dynamic landing page.</p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex gap-2 border-b border-slate-200">
        <button 
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-[2px] transition-all cursor-pointer ${
            activeTab === 'SECTIONS' 
              ? 'border-indigo-600 text-indigo-600 font-semibold' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('SECTIONS')}
        >
          <span className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Layout Sections
          </span>
        </button>
        <button 
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-[2px] transition-all cursor-pointer ${
            activeTab === 'STATS' 
              ? 'border-indigo-600 text-indigo-600 font-semibold' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('STATS')}
        >
          <span className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4" />
            Stats Counters
          </span>
        </button>
        <button 
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-[2px] transition-all cursor-pointer ${
            activeTab === 'PARTNERS' 
              ? 'border-indigo-600 text-indigo-600 font-semibold' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('PARTNERS')}
        >
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Partners & Clients
          </span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 flex flex-col items-center justify-center text-slate-400 gap-3 shadow-sm">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          <span className="text-sm font-medium">Loading builder database...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: Sections */}
          {activeTab === 'SECTIONS' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Manage Landing Page Sections</h2>
              <div className="divide-y divide-slate-100">
                {sections.map((sec) => (
                  <div key={sec.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex flex-col">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {sec.sectionKey} - {sec.title || '(No Title Content)'}
                      </span>
                      <span className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                        <span>Subtitle: {sec.subtitle || 'None'}</span>
                        <span>&bull;</span>
                        <span className={`inline-flex items-center gap-1 font-semibold ${sec.isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {sec.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          {sec.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 shrink-0">
                      <button 
                        onClick={() => handleSectionToggle(sec)} 
                        className={`px-3 py-1.5 border rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm ${
                          sec.isActive 
                            ? 'bg-amber-50 hover:bg-amber-100 border-amber-100 text-amber-700' 
                            : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-100 text-emerald-700'
                        }`}
                      >
                        {sec.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button 
                        onClick={() => setEditingSection(sec)} 
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Configure</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Stats Counters */}
          {activeTab === 'STATS' && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
              {/* Left: Stats List */}
              <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">Active Stats Counters</h2>
                <div className="divide-y divide-slate-100">
                  {stats.map((stat) => (
                    <div key={stat.id} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div className="min-w-0 flex flex-col">
                        <span className="text-lg font-extrabold text-indigo-600 tracking-tight">{stat.value}</span>
                        <span className="text-xs font-medium text-slate-700 mt-0.5">{stat.label}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button 
                          onClick={() => { setEditingStatId(stat.id); setStatLabel(stat.label); setStatValue(stat.value); }} 
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded text-xs font-medium transition-all cursor-pointer shadow-sm"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteStat(stat.id)} 
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded text-xs font-medium transition-all cursor-pointer shadow-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Stats Editor */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  {editingStatId ? '🔧 Edit Stats Counter' : '➕ Create Stats Counter'}
                </h2>
                <form onSubmit={handleSaveStat} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700">Stat Label *</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                      value={statLabel} 
                      onChange={(e) => setStatLabel(e.target.value)} 
                      placeholder="Corporate Clients" 
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700">Stat Value (Number/Text) *</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                      value={statValue} 
                      onChange={(e) => setStatValue(e.target.value)} 
                      placeholder="500+" 
                    />
                  </div>

                  <div className="flex gap-3 pt-3 border-t border-slate-100">
                    <button 
                      type="submit" 
                      disabled={submitting} 
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{editingStatId ? 'Update Stat' : 'Add Stat'}</span>
                    </button>
                    {editingStatId && (
                      <button 
                        type="button" 
                        onClick={() => { setEditingStatId(null); setStatLabel(''); setStatValue(''); }} 
                        className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-sm font-medium transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: Partners/Logos */}
          {activeTab === 'PARTNERS' && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
              {/* Left: Partners List */}
              <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">Partners & Clients List</h2>
                {partners.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-10">No logos uploaded yet.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {partners.map((partner) => (
                      <div 
                        key={partner.id} 
                        className="relative group bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center transition-all duration-200"
                      >
                        <button 
                          onClick={() => handleDeletePartner(partner.id)} 
                          className="absolute top-2 right-2 p-1 bg-white hover:bg-rose-50 border border-slate-100 hover:border-rose-200 rounded-md text-rose-500 hover:text-rose-600 shadow-sm opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <div className="h-10 w-full flex items-center justify-center overflow-hidden">
                          <img src={partner.logoUrl} alt={partner.name} className="max-h-full max-w-full object-contain opacity-80 group-hover:opacity-100 transition-all" />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 mt-3 block w-full truncate text-center">{partner.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Partner Form */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">➕ Add Partner Logo</h2>
                <form onSubmit={handleSavePartner} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700">Partner Name *</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                      value={partnerName} 
                      onChange={(e) => setPartnerName(e.target.value)} 
                      placeholder="Global certifiers" 
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700">Logo Path / URL *</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        required 
                        className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                        value={partnerLogo} 
                        onChange={(e) => setPartnerLogo(e.target.value)} 
                        placeholder="/uploads/logo.png" 
                      />
                      <button 
                        type="button" 
                        onClick={() => setIsPartnerPickerOpen(true)} 
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer"
                      >
                        Browse
                      </button>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={submitting} 
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Add Partner Logo</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {/* Layout Editor Headless Modal */}
      <Transition.Root show={editingSection !== null} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setEditingSection(null)}>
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
                <Dialog.Panel className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-2xl border border-slate-200 flex flex-col">
                  {/* Modal Header */}
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <Dialog.Title className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-indigo-500" />
                      <span>Configure Section Content: {editingSection?.sectionKey}</span>
                    </Dialog.Title>
                    <button 
                      onClick={() => setEditingSection(null)} 
                      className="p-1 rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modal Form Body */}
                  {editingSection && (
                    <form onSubmit={handleSaveSection} className="p-6 space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-700">Section Title</label>
                          <input 
                            type="text" 
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                            value={editingSection.title || ''} 
                            onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })} 
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-700">Section Subtitle</label>
                          <input 
                            type="text" 
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                            value={editingSection.subtitle || ''} 
                            onChange={(e) => setEditingSection({ ...editingSection, subtitle: e.target.value })} 
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Description Text</label>
                        <textarea 
                          className="w-full min-h-[100px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                          value={editingSection.description || ''} 
                          onChange={(e) => setEditingSection({ ...editingSection, description: e.target.value })} 
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-700">Button Label</label>
                          <input 
                            type="text" 
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                            value={editingSection.buttonText || ''} 
                            onChange={(e) => setEditingSection({ ...editingSection, buttonText: e.target.value })} 
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-700">Button Redirect Link</label>
                          <input 
                            type="text" 
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                            value={editingSection.buttonLink || ''} 
                            onChange={(e) => setEditingSection({ ...editingSection, buttonLink: e.target.value })} 
                          />
                        </div>
                      </div>

                      {editingSection.sectionKey === 'HERO' && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">Hero Carousel Slides</h3>
                              <p className="text-xs text-slate-500 mt-1">Add images or videos with editable overlay text.</p>
                            </div>
                            <button
                              type="button"
                              onClick={addHeroSlide}
                              className="admin-button-secondary min-h-9 px-3 text-xs"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add Slide
                            </button>
                          </div>

                          <div className="space-y-4">
                            {heroSlides.map((slide, index) => (
                              <div key={slide.id || index} className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Slide {index + 1}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeHeroSlide(index)}
                                    className="admin-button-danger min-h-8 px-2 py-1"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Remove
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-700">Media Type</label>
                                    <select
                                      className="admin-field"
                                      value={slide.mediaType}
                                      onChange={(e) => updateHeroSlide(index, 'mediaType', e.target.value as HeroSlide['mediaType'])}
                                    >
                                      <option value="image">Image</option>
                                      <option value="video">Video</option>
                                    </select>
                                  </div>

                                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                                    <label className="text-xs font-semibold text-slate-700">Media URL</label>
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        className="admin-field"
                                        value={slide.src}
                                        onChange={(e) => updateHeroSlide(index, 'src', e.target.value)}
                                        placeholder={slide.mediaType === 'video' ? '/uploads/hero-video.mp4' : '/uploads/hero.jpg'}
                                      />
                                      <button
                                        type="button"
                                        onClick={() => setHeroSlideMediaIndex(index)}
                                        className="admin-button-secondary min-h-10 px-3 text-xs"
                                      >
                                        Browse
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-700">Title</label>
                                    <input className="admin-field" value={slide.title} onChange={(e) => updateHeroSlide(index, 'title', e.target.value)} />
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-700">Subtitle</label>
                                    <input className="admin-field" value={slide.subtitle} onChange={(e) => updateHeroSlide(index, 'subtitle', e.target.value)} />
                                  </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                  <label className="text-xs font-semibold text-slate-700">Overlay Description</label>
                                  <textarea className="admin-field min-h-[80px]" value={slide.description} onChange={(e) => updateHeroSlide(index, 'description', e.target.value)} />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-700">Button Label</label>
                                    <input className="admin-field" value={slide.buttonText} onChange={(e) => updateHeroSlide(index, 'buttonText', e.target.value)} />
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-700">Button Link</label>
                                    <input className="admin-field" value={slide.buttonLink} onChange={(e) => updateHeroSlide(index, 'buttonLink', e.target.value)} />
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-700">Overlay Strength</label>
                                    <select
                                      className="admin-field"
                                      value={slide.overlay}
                                      onChange={(e) => updateHeroSlide(index, 'overlay', e.target.value as HeroSlide['overlay'])}
                                    >
                                      <option value="light">Light</option>
                                      <option value="medium">Medium</option>
                                      <option value="dark">Dark</option>
                                    </select>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {editingSection.sectionKey !== 'HERO' && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Section Image Path / URL</label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" 
                            value={editingSection.image || ''} 
                            onChange={(e) => setEditingSection({ ...editingSection, image: e.target.value })} 
                            placeholder="/uploads/hero.jpg" 
                          />
                          <button 
                            type="button" 
                            onClick={() => setIsSectionPickerOpen(true)}
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer"
                          >
                            Browse
                          </button>
                        </div>
                      </div>
                      )}

                      {/* Modal Footer Actions */}
                      <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                        <button 
                          type="button" 
                          onClick={() => setEditingSection(null)} 
                          className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-sm font-medium transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          disabled={submitting}
                          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
                        >
                          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                          <span>{submitting ? 'Saving section...' : 'Update Section Content'}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Shared Media pickers modals */}
      {isPartnerPickerOpen && (
        <MediaPicker 
          onSelect={(url) => setPartnerLogo(url)} 
          onClose={() => setIsPartnerPickerOpen(false)} 
        />
      )}

      {isSectionPickerOpen && editingSection && (
        <MediaPicker 
          onSelect={(url) => setEditingSection({ ...editingSection, image: url })} 
          onClose={() => setIsSectionPickerOpen(false)} 
        />
      )}

      {heroSlideMediaIndex !== null && editingSection && (
        <MediaPicker
          onSelect={(url) => updateHeroSlide(heroSlideMediaIndex, 'src', url)}
          onClose={() => setHeroSlideMediaIndex(null)}
        />
      )}
    </div>
  );
}
