import React, { useState } from 'react';
import { 
  MissingPersonReport, 
  LostAndFoundReport, 
  ReliefCamp 
} from '../types';
import { cloudinaryService } from '../services/cloudinaryService';
import { 
  Search, 
  UserPlus, 
  Sparkles, 
  FolderLock, 
  CheckCircle2, 
  MapPin, 
  AlertCircle, 
  Phone, 
  Clock, 
  HelpCircle, 
  ShieldCheck, 
  Tag, 
  ChevronRight, 
  Trash2, 
  UserCheck, 
  Plus, 
  Package, 
  Info,
  SlidersHorizontal,
  Camera
} from 'lucide-react';

interface PeopleRegistryProps {
  camps: ReliefCamp[];
  missingPeople: MissingPersonReport[];
  lostFoundItems: LostAndFoundReport[];
  onAddMissingPerson: (report: Omit<MissingPersonReport, 'id'>) => void;
  onUpdateMissingStatus: (id: string, status: MissingPersonReport['status']) => void;
  onAddLostFoundItem: (report: Omit<LostAndFoundReport, 'id' | 'reportedAt'>) => void;
  onClaimLostFoundItem: (id: string, claimantName: string, claimantAadhar?: string, claimantPhone?: string) => void;
  persona: string;
}

export default function PeopleRegistry({
  camps,
  missingPeople,
  lostFoundItems,
  onAddMissingPerson,
  onUpdateMissingStatus,
  onAddLostFoundItem,
  onClaimLostFoundItem,
  persona
}: PeopleRegistryProps) {
  
  // Interactive Tabs inside Registry
  const [subTab, setSubTab] = useState<'missing' | 'lostfound'>('missing');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [genderFilter, setGenderFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // New Missing Person Form States
  const [showMissingForm, setShowMissingForm] = useState(false);
  const [mName, setMName] = useState('');
  const [mAge, setMAge] = useState('');
  const [mGender, setMGender] = useState('Male');
  const [mLocation, setMLocation] = useState('');
  const [mTime, setMTime] = useState('');
  const [mContact, setMContact] = useState('');
  const [mReporter, setMReporter] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mPhoto, setMPhoto] = useState('');
  const [isPhotoDragging, setIsPhotoDragging] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // New Lost & Found Form States
  const [showItemForm, setShowItemForm] = useState(false);
  const [iName, setIName] = useState('');
  const [iCategory, setICategory] = useState('Documents & Cards');
  const [iLocation, setILocation] = useState('');
  const [iCamp, setICamp] = useState('');
  const [iContact, setIContact] = useState('');
  const [iDesc, setIDesc] = useState('');

  // Claim Form popup state
  const [claimingItemId, setClaimingItemId] = useState<string | null>(null);
  const [claimantName, setClaimantName] = useState('');
  const [claimantAadhar, setClaimantAadhar] = useState('');
  const [claimantPhone, setClaimantPhone] = useState('');

  // Alerts feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handlePhotoFile = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      triggerToast('⚠️ Image too large. Max size of 5MB permitted.');
      return;
    }
    try {
      setIsUploadingPhoto(true);
      triggerToast('📤 Uploading photo to Cloudinary secure cloud...');
      const uploadedUrl = await cloudinaryService.uploadPhoto(file);
      setMPhoto(uploadedUrl);
      triggerToast('✓ Photograph successfully verified and stored in Cloudinary.');
    } catch (err: any) {
      console.error(err);
      triggerToast(`❌ Cloudinary error: ${err.message || 'Unable to upload photo'}`);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  // Missing person submission
  const handleMissingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mLocation.trim() || !mContact.trim() || !mReporter.trim()) {
      triggerToast('⚠️ Please supply Name, Last Seen Location, Contact details, and Report Owner.');
      return;
    }

    onAddMissingPerson({
      name: mName.trim(),
      age: parseInt(mAge) || 25,
      gender: mGender,
      lastSeenLocation: mLocation.trim(),
      lastSeenTime: mTime.trim() || 'Just now',
      description: mDesc.trim() || 'No special physiological marks provided.',
      status: 'Missing',
      reportedBy: mReporter.trim(),
      contactNumber: mContact.trim(),
      photo: mPhoto || undefined
    });

    triggerToast(`✓ Registered Missing Person Bulletin for ${mName.trim()} in global servers.`);
    
    // Clear & collapse
    setMName('');
    setMAge('');
    setMLocation('');
    setMTime('');
    setMContact('');
    setMReporter('');
    setMDesc('');
    setMPhoto('');
    setShowMissingForm(false);
  };

  // Lost & Found item submission
  const handleItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!iName.trim() || !iLocation.trim() || !iContact.trim()) {
      triggerToast('⚠️ Please supply Item Title, Found Location, and Contact details.');
      return;
    }

    onAddLostFoundItem({
      itemName: iName.trim(),
      category: iCategory,
      foundLocation: iLocation.trim(),
      status: 'Unclaimed',
      description: iDesc.trim() || 'Contact holding desk to check.',
      campId: iCamp || (camps[0]?.id || 'camp-1'),
      contactNumber: iContact.trim()
    });

    triggerToast(`✓ Cataloged found asset "${iName.trim()}" successfully.`);
    setIName('');
    setILocation('');
    setIContact('');
    setIDesc('');
    setICamp('');
    setShowItemForm(false);
  };

  // Handlers for interactive click actions
  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimingItemId || !claimantName.trim()) return;

    onClaimLostFoundItem(claimingItemId, claimantName.trim(), claimantAadhar.trim(), claimantPhone.trim());
    triggerToast(`✓ Item successfully updated to Claimed status by ${claimantName.trim()}.`);
    setClaimantName('');
    setClaimantAadhar('');
    setClaimantPhone('');
    setClaimingItemId(null);
  };

  // Filters computed
  const filteredMissing = missingPeople.filter((p) => {
    if (p.approved === false) {
      return false;
    }
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.lastSeenLocation.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.reportedBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' ? true : p.status === statusFilter;
    const matchesGender = genderFilter === 'all' ? true : p.gender === genderFilter;
    return matchesSearch && matchesStatus && matchesGender;
  });

  const filteredItems = lostFoundItems.filter((item) => {
    if (item.approved === false) {
      return false;
    }
    const matchesSearch = item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.foundLocation.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' ? true : item.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' ? true : item.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border-l-4 border-emerald-500 text-white p-4 rounded-xl shadow-2xl text-xs flex items-center gap-2 max-w-sm animate-fade-in font-sans">
          <Info className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header card display (Anti-AI-Slop Clean Typography) */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="bg-blue-500/15 text-blue-400 px-3.5 py-1 text-[10px] font-mono tracking-widest uppercase font-bold rounded-full border border-blue-500/20">
                Official Calamity Registry (24/7 Desk)
              </span>
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans text-white">
              Lost & Found and Missing Persons Directory
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Centralized, searchable bulletin indexing citizens detached during evacuations and properties recovered during search & rescue missions.
            </p>
          </div>

          <div className="flex gap-4 shrink-0">
            {subTab === 'missing' ? (
              <button
                onClick={() => setShowMissingForm(!showMissingForm)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Register Missing Person
              </button>
            ) : (
              <button
                onClick={() => setShowItemForm(!showItemForm)}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Index Found Item
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Control Switch: Missing Persons vs Lost & Found */}
      <div className="flex justify-between items-center bg-white p-3 rounded-2xl border border-slate-200">
        
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSubTab('missing');
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              subTab === 'missing'
                ? 'bg-slate-900 text-white font-bold'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            Missing Persons Board ({missingPeople.length})
          </button>
          <button
            onClick={() => {
              setSubTab('lostfound');
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              subTab === 'lostfound'
                ? 'bg-slate-900 text-white font-bold'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            Lost & Found Items Directory ({lostFoundItems.length})
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2.5 text-xs text-slate-550 text-slate-500 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-100">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Integrates directly with <strong>Suryamal Civil Command Center</strong></span>
        </div>
      </div>

      {/* Floating Interactive Forms */}
      {showMissingForm && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500/20 p-5 space-y-4 animate-slide-up">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <UserPlus className="text-emerald-600 w-4.5 h-4.5" />
              File New Missing Person Bulletin
            </h3>
            <button 
              onClick={() => setShowMissingForm(false)}
              className="text-slate-400 hover:text-slate-650 font-bold text-xs"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleMissingSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">FullName of Missing Citizen</label>
              <input
                type="text"
                required
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                placeholder="e.g. Ramesh Kumar Patel"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Approximate Age</label>
              <input
                type="number"
                required
                value={mAge}
                onChange={(e) => setMAge(e.target.value)}
                placeholder="e.g. 42"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Gender</label>
              <select
                value={mGender}
                onChange={(e) => setMGender(e.target.value)}
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Last Seen Location Spot</label>
              <input
                type="text"
                required
                value={mLocation}
                onChange={(e) => setMLocation(e.target.value)}
                placeholder="e.g. Sector-3 Sector-Office Water pump"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Estimated Datetime Period</label>
              <input
                type="text"
                value={mTime}
                onChange={(e) => setMTime(e.target.value)}
                placeholder="e.g. 21st May, approx 4 PM"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Your Contact Mobile</label>
              <input
                type="tel"
                required
                value={mContact}
                onChange={(e) => setMContact(e.target.value)}
                placeholder="e.g. +91 94500 23114"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Physical Identification Remarks & Clothing</label>
              <textarea
                rows={2}
                value={mDesc}
                onChange={(e) => setMDesc(e.target.value)}
                placeholder="Details like clothing colors, glasses, medical needs, companion status info..."
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Report Submitter Guardian</label>
              <input
                type="text"
                required
                value={mReporter}
                onChange={(e) => setMReporter(e.target.value)}
                placeholder="e.g. Aarti Patil (Daughter)"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>

            {/* Custom Photo File Drag & Drop + Click Uploader */}
            <div className="md:col-span-3">
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Missing Person Photograph / Picture</label>
              <div 
                className={`mt-1 border-2 border-dashed rounded-xl p-4 text-center transition-all cursor-pointer ${
                  isPhotoDragging 
                    ? 'border-emerald-500 bg-emerald-50/10' 
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50'
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsPhotoDragging(true);
                }}
                onDragLeave={() => setIsPhotoDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsPhotoDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handlePhotoFile(file);
                }}
              >
                {isUploadingPhoto ? (
                  <div className="py-4 space-y-2">
                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-[10px] text-slate-500 font-mono">Uploading photograph to Cloudinary secure cloud...</p>
                  </div>
                ) : mPhoto ? (
                  <div className="flex flex-col items-center justify-center gap-1.5 py-1">
                    <div className="relative group w-20 h-20 rounded-lg overflow-hidden border border-slate-200 mx-auto">
                      <img 
                        src={mPhoto} 
                        alt="Missing person preview" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMPhoto('');
                        }}
                        className="absolute inset-0 bg-red-600/80 text-white font-bold text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Remove
                      </button>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-600">✓ Photograph uploaded to Cloudinary</span>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      id="m-photo-uploader"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handlePhotoFile(file);
                      }}
                    />
                    <label htmlFor="m-photo-uploader" className="cursor-pointer">
                      <Camera className="w-5 h-5 text-slate-400 mx-auto mb-1 stroke-1.5" />
                      <span className="text-[11px] font-semibold text-slate-700 block">
                        Drag and drop picture here or <span className="text-emerald-600 hover:underline">browse files</span>
                      </span>
                      <span className="text-[9px] text-slate-450 block mt-0.5">Supports JPG, PNG, WEBP (Max 5MB)</span>
                    </label>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-3 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowMissingForm(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl transition-all"
              >
                Cancel Process
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Verify & Raise Active Search
              </button>
            </div>
          </form>
        </div>
      )}

      {showItemForm && (
        <div className="bg-white rounded-2xl border-2 border-blue-500/20 p-5 space-y-4 animate-slide-up">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Package className="text-blue-600 w-4.5 h-4.5" />
              Index Recovered Citizen Asset
            </h3>
            <button 
              onClick={() => setShowItemForm(false)}
              className="text-slate-400 hover:text-slate-650 font-bold text-xs"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleItemSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Item Title / Specific Label</label>
              <input
                type="text"
                required
                value={iName}
                onChange={(e) => setIName(e.target.value)}
                placeholder="e.g. Leather Wallet containing Aadhaar card"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Asset Category Type</label>
              <select
                value={iCategory}
                onChange={(e) => setICategory(e.target.value)}
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none"
              >
                <option value="Documents & Cards">Government Documents, Passports, Aadhaar</option>
                <option value="Electronics & Mobile">Electronics, Mobiles, Chargers</option>
                <option value="Baggage / Wallets">Baggage, Purses, Wallets</option>
                <option value="Medical & Prescription">Prescription kits, Medical Devices</option>
                <option value="Other Assets">Other Unclassified belongings</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Recovered Location Zone</label>
              <input
                type="text"
                required
                value={iLocation}
                onChange={(e) => setILocation(e.target.value)}
                placeholder="e.g. Near Model School Camp Corridor B"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 font-bold text-blue-500">Securing Depot (Camp Held)</label>
              <select
                value={iCamp}
                onChange={(e) => setICamp(e.target.value)}
                className="w-full mt-1 bg-slate-50 border border-emerald-500/10 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none font-semibold text-slate-800"
              >
                <option value="">-- Choose Relief Camp holding center --</option>
                {camps.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Contact Number of Holder Office</label>
              <input
                type="tel"
                required
                value={iContact}
                onChange={(e) => setIContact(e.target.value)}
                placeholder="e.g. +91 97712 55304"
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Additional Identifiers (Brand, Colors, Markings)</label>
              <textarea
                rows={2}
                value={iDesc}
                onChange={(e) => setIDesc(e.target.value)}
                placeholder="Details like: Black leather with card name Amit Roy, key chain with flower logo, blue Samsonite..."
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowItemForm(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl transition-all"
              >
                Cancel Process
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Save & List Under Lost & Found
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Claim Form Dialog Overlay (Submitting item claim) */}
      {claimingItemId && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-805 text-white max-w-md w-full p-6 rounded-3xl space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">Claim Handover Authorization</h3>
              <button onClick={() => setClaimingItemId(null)} className="text-slate-500 hover:text-white font-bold text-xs">✕</button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Verify identity ownership cards prior to handovers. Please specify claimant identity or proxy volunteer coordinator details below.
            </p>

            <form onSubmit={handleClaimSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">Claimant Name / Verification Identity</label>
                <input
                  type="text"
                  required
                  value={claimantName}
                  onChange={(e) => setClaimantName(e.target.value)}
                  placeholder="e.g. Vikram Seth"
                  className="w-full mt-1.5 bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">Claimant Aadhaar Number</label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    value={claimantAadhar}
                    onChange={(e) => {
                      // Apply Aadhaar formatting: XXXX XXXX XXXX
                      let cleaned = e.target.value.replace(/\D/g, '');
                      let parts = [];
                      for (let i = 0; i < cleaned.length && i < 12; i += 4) {
                        parts.push(cleaned.substring(i, i + 4));
                      }
                      setClaimantAadhar(parts.join(' '));
                    }}
                    placeholder="e.g. 5600 1234 9901"
                    className="w-full mt-1.5 bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2 text-[11px] font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">Claimant Mobile Contact</label>
                  <input
                    type="tel"
                    required
                    value={claimantPhone}
                    onChange={(e) => setClaimantPhone(e.target.value)}
                    placeholder="e.g. +91 94450 11200"
                    className="w-full mt-1.5 bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2 text-[11px] font-mono focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="text-[9px] text-slate-500 bg-slate-950/80 border border-dashed border-slate-800 p-2.5 rounded-lg font-mono">
                Note: This record log is archived permanently. Ensure physical matching is verified by Government Relief Workers.
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setClaimingItemId(null)}
                  className="flex-1 bg-slate-950 border border-slate-800 text-slate-300 font-bold text-xs py-2.5 rounded-xl block cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs py-2.5 rounded-xl block cursor-pointer font-sans"
                >
                  Authorize Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Filter / Search Toolbar and Grid list */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
        
        {/* Search header & Filters */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={subTab === 'missing' ? 'Search by name, location, reporter...' : 'Search item name, brand, description...'}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9.5 pr-3 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 mr-1 hidden sm:block" />
            
            {/* Common Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none"
            >
              <option value="all">All Statuses</option>
              {subTab === 'missing' ? (
                <>
                  <option value="Missing">🔴 Missing</option>
                  <option value="Located">🟡 Located</option>
                  <option value="Safe/Reunited">🟢 Safe / Reunited</option>
                </>
              ) : (
                <>
                  <option value="Unclaimed">🔶 Unclaimed assets</option>
                  <option value="Claimed">🟢 Claimed handovers</option>
                </>
              )}
            </select>

            {/* Gender Filter (Only for Missing tab) */}
            {subTab === 'missing' && (
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none"
              >
                <option value="all">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            )}

            {/* Category Filter (Only for Lost and Found tab) */}
            {subTab === 'lostfound' && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none"
              >
                <option value="all">All Categories</option>
                <option value="Documents & Cards">Government Documents</option>
                <option value="Electronics & Mobile">Electronics</option>
                <option value="Baggage / Wallets font-bold">Baggage / Wallets</option>
                <option value="Medical & Prescription">Medical kits</option>
                <option value="Other Assets">Other Items</option>
              </select>
            )}

          </div>

        </div>

        {/* Dynamic Display Boards */}
        {subTab === 'missing' ? (
          
          // TAB 1: MISSING PERSONS RENDER BLOCK
          <div>
            {filteredMissing.length === 0 ? (
              <div className="text-center py-16 space-y-2 border border-slate-100 rounded-2xl bg-slate-50/50">
                <AlertCircle className="w-10 h-10 text-slate-350 mx-auto stroke-1" />
                <h4 className="text-sm font-bold text-slate-700">No matching search bulletins</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Verify the filtering constraints or write a new registry bulletin to track the citizen.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredMissing.map((p) => {
                  const isPowerUser = persona === 'Super Administrator' || persona === 'Zone Relief Coordinator';
                  return (
                    <div 
                      key={p.id}
                      className={`rounded-2xl border p-4.5 space-y-4 transition-all relative overflow-hidden flex flex-col justify-between ${
                        p.status === 'Safe/Reunited' 
                          ? 'bg-emerald-50/30 border-emerald-100/80 hover:bg-emerald-50/60' 
                          : p.status === 'Located' 
                          ? 'bg-amber-50/10 border-amber-100/60' 
                          : 'bg-white border-slate-200 hover:border-slate-350 hover:shadow-xs'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex gap-3.5 items-start">
                          {p.photo ? (
                            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                              <img 
                                src={p.photo} 
                                alt={p.name} 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 text-slate-350">
                              <Camera className="w-6 h-6 stroke-1" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">BULLETIN ID #{p.id.toUpperCase()}</span>
                            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 truncate leading-snug">{p.name}</h4>
                            
                            {/* Render Status Label dynamically */}
                            <div className="mt-1">
                              <span className={`inline-block text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-md border ${
                                p.status === 'Safe/Reunited'
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                  : p.status === 'Located'
                                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                                  : 'bg-red-50 text-red-600 border-red-200'
                              }`}>
                                {p.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Physical attributes */}
                        <div className="flex gap-2 text-[10.5px] font-semibold text-slate-600 pb-1.5 border-b border-slate-100/80">
                          <span className="bg-slate-100 px-2 py-0.5 rounded">Age: {p.age} yrs</span>
                          <span className="bg-slate-100 px-2 py-0.5 rounded">Gender: {p.gender}</span>
                        </div>

                        {/* Last Seen Information Block */}
                        <div className="space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>
                              Last seen: <strong>{p.lastSeenLocation}</strong>
                            </span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>
                              Seen temporal period: <strong className="font-mono">{p.lastSeenTime}</strong>
                            </span>
                          </div>
                        </div>

                        {/* Additional identifiers block */}
                        {p.description && (
                          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[11px] text-slate-500 font-medium italic leading-relaxed">
                            "{p.description}"
                          </div>
                        )}

                        {/* Contact report header details */}
                        <div className="pt-2 border-t border-dashed border-slate-100 space-y-1 text-[11px]">
                          <div className="text-slate-500">
                            Report Owner: <span className="font-bold text-slate-805">{p.reportedBy}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <a href={`tel:${p.contactNumber}`} className="font-mono hover:underline font-bold text-slate-900">{p.contactNumber}</a>
                          </div>
                        </div>
                      </div>

                      {/* Admin/Coordinator Action overrides (Requirement 9: Citizens can only see status and cannot update it) */}
                      {p.status !== 'Safe/Reunited' && persona !== 'Volunteer Responder' && (
                        <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                          {p.status === 'Missing' && (
                            <button
                              onClick={() => onUpdateMissingStatus(p.id, 'Located')}
                              className="text-[10px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/60 flex-1 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              📍 Log as Located
                            </button>
                          )}
                          <button
                            onClick={() => onUpdateMissingStatus(p.id, 'Safe/Reunited')}
                            className="text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex-1 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer text-center"
                          >
                            Reunited / Safe ✓
                          </button>
                        </div>
                      )}

                      {p.status === 'Safe/Reunited' && (
                        <div className="mt-3 bg-emerald-100/50 p-2 rounded-lg text-emerald-800 text-[10px] font-semibold text-center flex items-center justify-center gap-1.5 border border-emerald-200/50">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Reunited with guardians safely
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}
          </div>

        ) : (
          
          // TAB 2: LOST AND FOUND ITEMS RENDER BLOCK
          <div>
            {filteredItems.length === 0 ? (
              <div className="text-center py-16 space-y-2 border border-slate-100 rounded-2xl bg-slate-50/50">
                <Package className="w-10 h-10 text-slate-350 mx-auto stroke-1" />
                <h4 className="text-sm font-bold text-slate-700">No recovered assets found</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Adjust active filter parameters, or catalog verified recovered properties below.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredItems.map((item) => {
                  const hostCamp = camps.find(c => c.id === item.campId);
                  return (
                    <div 
                      key={item.id}
                      className={`rounded-2xl border p-4.5 space-y-4 transition-all relative overflow-hidden flex flex-col justify-between ${
                        item.status === 'Claimed' 
                          ? 'bg-slate-50/80 border-slate-205 border-slate-200 opacity-80' 
                          : 'bg-white border-slate-200 hover:border-slate-350 hover:shadow-xs'
                      }`}
                    >
                      <div className="space-y-3.5">
                        
                        <div className="flex justify-between items-start gap-1">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">ASSET ID #{item.id.toUpperCase()}</span>
                            <h4 className="text-sm font-extrabold tracking-tight text-slate-900">{item.itemName}</h4>
                            <span className="inline-flex text-[9px] font-bold font-mono bg-indigo-50 text-indigo-700 px-1.5 py-0.2.5 rounded border border-indigo-100">
                              🏷️ {item.category}
                            </span>
                          </div>

                          <span className={`text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-full border ${
                            item.status === 'Claimed'
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-250 border-emerald-200'
                              : 'bg-amber-50 text-amber-600 border-amber-250 border-amber-200'
                          }`}>
                            {item.status}
                          </span>
                        </div>

                        {/* Location Details panel */}
                        <div className="space-y-2 text-xs text-slate-600 pb-2 border-b border-slate-100/80">
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>
                              Found Locality: <strong className="text-slate-800">{item.foundLocation}</strong>
                            </span>
                          </div>
                          
                          <div className="flex items-start gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>
                              Cataloged period: <strong className="font-mono text-slate-700 text-[10.5px]">{item.reportedAt}</strong>
                            </span>
                          </div>

                          {hostCamp && (
                            <div className="flex items-start gap-1.5 bg-slate-50 p-2 rounded-lg border border-slate-150">
                              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <span className="block text-[9px] text-slate-400 uppercase font-mono font-bold">CURRENT SECURED DEPOT</span>
                                <span className="font-semibold text-slate-800 text-[11px] block truncate">{hostCamp.name}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Description identifiers */}
                        <p className="text-[11px] text-slate-500 font-medium italic leading-relaxed">
                          "{item.description}"
                        </p>

                        {/* Handover claims state */}
                        {item.status === 'Claimed' ? (
                          <div className="bg-emerald-50 text-emerald-800 p-2.5 rounded-xl text-xs space-y-1">
                            <span className="block text-[9px] font-mono font-bold uppercase text-emerald-600 leading-none">CLAIMED HANDOVER VERIFIED</span>
                            <p className="font-bold leading-tight">Claimed by: {item.claimedBy || 'Verified Citizen'}</p>
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-dashed border-slate-100 text-xs">
                            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase block">Hold Desk Mobile</span>
                            <div className="flex items-center gap-1.5 text-slate-700 font-bold mt-0.5">
                              <Phone className="w-3 h-3 text-blue-600" />
                              <a href={`tel:${item.contactNumber}`} className="font-mono text-slate-900 hover:underline">{item.contactNumber}</a>
                            </div>
                          </div>
                        )}

                      </div>

                      {/* Claim Verification actions */}
                      {item.status === 'Unclaimed' && (
                        <div className="mt-4 pt-3 border-t border-slate-100">
                          <button
                            onClick={() => setClaimingItemId(item.id)}
                            className="w-full text-xs font-bold text-center bg-blue-600 hover:bg-blue-700 text-white py-1.5.5 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
                          >
                            Verify & Dispatch Handover Claim
                          </button>
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}
          </div>

        )}

      </div>

    </div>
  );
}
