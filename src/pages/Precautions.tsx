import React, { useState } from 'react';
import { DisastrousPrecaution } from '../types';
import { 
  ShieldAlert, 
  Megaphone, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Search, 
  Layers,
  Sparkles,
  Info,
  BookOpen,
  ArrowRight,
  UserCheck
} from 'lucide-react';

interface PrecautionsPageProps {
  precautions: DisastrousPrecaution[];
  onAddPrecaution: (precaution: Omit<DisastrousPrecaution, 'id'>) => void;
  onDeletePrecaution: (id: string) => void;
  persona: string;
}

export default function PrecautionsPage({
  precautions,
  onAddPrecaution,
  onDeletePrecaution,
  persona
}: PrecautionsPageProps) {
  
  const isAdmin = persona === 'Super Administrator';

  // State filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDisaster, setSelectedDisaster] = useState<string>('All');

  // Form inputs
  const [showAddForm, setShowAddForm] = useState(false);
  const [formDisaster, setFormDisaster] = useState('Flood');
  const [formTitle, setFormTitle] = useState('');
  const [formTipsText, setFormTipsText] = useState(''); // Comma or lines separated
  const [formAuthor, setFormAuthor] = useState('NDEA Safety Advisory Board');
  const [toast, setToast] = useState<string | null>(null);

  // Simple checkboxes ticks state for interactive client checklist
  const [checkedTips, setCheckedTips] = useState<Record<string, boolean>>({});

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formTipsText.trim()) {
      triggerToast('⚠️ Please supply an advisory title and guideline points.');
      return;
    }

    // Parse lines or commas into array
    const tipsList = formTipsText
      .split(/[\n,]+/)
      .map(t => t.trim())
      .filter(t => t.length > 5);

    if (tipsList.length === 0) {
      triggerToast('⚠️ Please provide substantial guideline sentences.');
      return;
    }

    onAddPrecaution({
      disasterType: formDisaster,
      title: formTitle.trim(),
      precautions: tipsList,
      postedBy: formAuthor.trim(),
      postedAt: 'Just now',
      active: true
    });

    triggerToast('✓ Published Official Advisory Safety Bulletin!');
    
    // Clear
    setFormTitle('');
    setFormTipsText('');
    setShowAddForm(false);
  };

  const toggleTip = (precaptionId: string, tipIndex: number) => {
    const key = `${precaptionId}-${tipIndex}`;
    setCheckedTips(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const filtered = precautions.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.precautions.some(tip => tip.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDisaster = selectedDisaster === 'All' || item.disasterType === selectedDisaster;
    return matchesSearch && matchesDisaster;
  });

  const disasterTypes = ['All', 'Flood', 'Cyclone', 'Landslide', 'Fire', 'Chemical Leak', 'Other'];

  const getDisasterEmoji = (type: string) => {
    switch (type.toLowerCase()) {
      case 'flood': return '🌊';
      case 'cyclone': return '🌀';
      case 'landslide': return '⛰️';
      case 'fire': return '🔥';
      case 'chemical leak': return '☣️';
      default: return '⚠️';
    }
  };

  return (
    <div className="space-y-6 font-sans">

      {/* Toast Notice */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border-l-4 border-emerald-500 text-white p-4 rounded-xl shadow-2xl text-xs flex items-center gap-2 max-w-sm animate-pulse">
          <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-3xs">
        <div>
          <h1 className="text-xl font-bold text-slate-950 font-sans tracking-tight flex items-center gap-2">
            🛡️ Essential Safety & Crisis Precautions Council
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Access official emergency checklists and protective guidelines issued dynamically during approved critical hazards and incidents.
          </p>
        </div>
        
        {isAdmin && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            {showAddForm ? 'Hide Draft Panel' : 'Draft Advisory Bulletin'}
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left/Main list panel */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Searching and Filter tabs */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search instructions..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium transition-colors"
              />
            </div>

            {/* Horizontal Filter */}
            <div className="flex gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
              {disasterTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedDisaster(type)}
                  className={`text-[11px] px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer font-bold ${
                    selectedDisaster === type 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {getDisasterEmoji(type)} {type}
                </button>
              ))}
            </div>
          </div>

          {/* List display */}
          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
              <BookOpen className="w-12 h-12 text-slate-200 mx-auto" strokeWidth={1} />
              <h4 className="font-bold text-xs mt-3 text-slate-700">No matching guidelines found</h4>
              <p className="text-[10px] text-slate-450 mt-1">Guidelines are published automatically following approved disasters or drafted directly by crisis staff.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs animate-fade-in relative overflow-hidden">
                  
                  {/* Decorative Disaster Indicator Ribbon */}
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-505 bg-indigo-600" />

                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="bg-indigo-50 text-indigo-700 text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-lg">
                        {getDisasterEmoji(item.disasterType)} {item.disasterType.toUpperCase()} EMERGENCY ADVISORY
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-950 mt-2 font-sans leading-snug">{item.title}</h3>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          if (window.confirm('Delete this advisory bulletin permanently?')) {
                            onDeletePrecaution(item.id);
                            triggerToast('✓ Advisory bulletin deleted successfully.');
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-50 rounded-lg transition-all cursor-pointer"
                        title="Delete Advisory"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Checklist Points */}
                  <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-150 space-y-2.5">
                    <p className="text-[10px] text-slate-450 font-bold uppercase font-mono tracking-wider mb-2 text-slate-450 leading-none">
                      📋 Interactive Emergency Protocol Checklist
                    </p>
                    {item.precautions.map((tip, idx) => {
                      const isTicked = checkedTips[`${item.id}-${idx}`];
                      return (
                        <div 
                          key={idx}
                          onClick={() => toggleTip(item.id, idx)}
                          className={`flex items-start gap-3 p-2.5 rounded-lg border transition-all text-xs cursor-pointer select-none ${
                            isTicked 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-950 font-medium' 
                              : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-705 text-slate-700'
                          }`}
                        >
                          <input 
                            type="checkbox"
                            checked={!!isTicked}
                            onChange={() => {}} // Swallowed: checked on outer div click
                            className="mt-0.5 pointer-events-none rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                          />
                          <span className={`${isTicked ? 'line-through opacity-60' : ''}`}>{tip}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Precaution Metadata Footer Info */}
                  <div className="pt-3.5 border-t border-slate-100 flex justify-between items-center text-[10.5px] text-slate-450">
                    <span className="flex items-center gap-1 font-medium font-mono text-slate-500">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" /> Issued: {item.postedBy}
                    </span>
                    <span className="text-[10px] bg-indigo-50 text-indigo-805 font-mono px-1.5 py-0.2 rounded font-semibold">Verified NDEA Control</span>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>

        {/* Right side form and instructions info card */}
        <div className="space-y-6">
          
          {/* Admin Draft Tool */}
          {isAdmin && showAddForm && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 animate-fade-in relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800 mb-4">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono">Draft New Advisory Guidelines</h3>
              </div>

              <form onSubmit={handlePublish} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold">Advisory Disaster Type</label>
                  <select
                    value={formDisaster}
                    onChange={(e) => setFormDisaster(e.target.value)}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white focus:outline-none cursor-pointer"
                  >
                    <option value="Flood">Flood 🌊</option>
                    <option value="Cyclone">Cyclone 🌀</option>
                    <option value="Landslide">Landslide ⛰️</option>
                    <option value="Fire">Fire 🔥</option>
                    <option value="Chemical Leak">Chemical Leak ☣️</option>
                    <option value="Other">Other Advisory ⚠️</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold">Precaution Advisory Title</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Mandatory Evacuation Procedures Chennai Zone"
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold leading-none">Guideline Bullet Points</label>
                  <span className="block text-[9px] text-slate-500 mt-1 mb-2 leading-none">Separate multiple points using commas or new line enters:</span>
                  <textarea
                    required
                    value={formTipsText}
                    onChange={(e) => setFormTipsText(e.target.value)}
                    placeholder="e.g. Do not walk into moving flood waters, Pack emergency clothing kit, Register missing relatives with secure desk"
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold animate-pulse">Official Issuer Authority</label>
                  <input
                    type="text"
                    required
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white focus:outline-none font-mono text-[11px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2 rounded-lg transition-all cursor-pointer shadow-md"
                >
                  Publish Authorized Advisory
                </button>
              </form>
            </div>
          )}

          {/* Quick Info Council Board */}
          <div className="bg-slate-50/50 rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-indigo-650" /> Advisory Compliance Guidelines
              </h4>
              <p className="text-[11px] text-slate-500 leading-normal mt-1">
                National Disaster Emergency Precautions are issued by authorized staff under secure channels to coordinate citizens actions during life-threatening incidents.
              </p>
            </div>

            <div className="space-y-2 text-[10.5px] text-slate-600">
              <div className="flex items-start gap-1.5 bg-white p-2.5 rounded-xl border border-slate-150">
                <span className="font-bold text-indigo-600">🌊 Torrential Floods:</span>
                <span>Turn off general switches and relocate to secure levels with potable water caches.</span>
              </div>
              <div className="flex items-start gap-1.5 bg-white p-2.5 rounded-xl border border-slate-150">
                <span className="font-bold text-indigo-600">⛰️ Landslides:</span>
                <span>Follow evacuation routes and listen carefully for crumbling or mud-flow noises.</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-450 text-slate-450 leading-relaxed font-mono">
              ★ <strong>Automatic advisory mapping:</strong> When staff approves an incident hazard of type Flood, Cyclone, or Landslide inside the control office, matches of official advisory bulletins are mapped automatically here.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
