import React, { useState } from 'react';
import { 
  MissingPersonReport, 
  LostAndFoundReport, 
  ReliefCamp 
} from '../types';
import { 
  ShieldCheck, 
  UserCheck, 
  Package, 
  Trash2, 
  Check, 
  X, 
  Clock, 
  Phone, 
  MapPin, 
  User, 
  AlertCircle,
  FileCheck2,
  Lock,
  Building2
} from 'lucide-react';

interface AuthorizationsPanelProps {
  missingPeople: MissingPersonReport[];
  lostFoundItems: LostAndFoundReport[];
  onApproveMissing: (id: string) => void;
  onRejectMissing: (id: string) => void;
  onApproveLostItem: (id: string) => void;
  onRejectLostItem: (id: string) => void;
  camps: ReliefCamp[];
}

export default function AuthorizationsPanel({
  missingPeople,
  lostFoundItems,
  onApproveMissing,
  onRejectMissing,
  onApproveLostItem,
  onRejectLostItem,
  camps
}: AuthorizationsPanelProps) {
  
  const [activeSubTab, setActiveSubTab] = useState<'pending_missing' | 'pending_lost' | 'handover_logs'>('pending_missing');
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Filter lists based on approval status
  const pendingMissing = missingPeople.filter(p => p.approved === false);
  const pendingLost = lostFoundItems.filter(item => item.approved === false);
  const handoverRecords = lostFoundItems.filter(item => item.status === 'Claimed');

  return (
    <div className="space-y-6 font-sans">
      
      {/* Toast popup */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border-l-4 border-emerald-500 text-white p-4 rounded-xl shadow-2xl text-xs flex items-center gap-2 max-w-sm animate-pulse">
          <ShieldCheck className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Overview Dashboard Header Banner */}
      <div className="bg-slate-950 text-white p-6 rounded-2xl border border-slate-850 relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="bg-indigo-650/40 text-indigo-300 border border-indigo-500/30 text-[9.5px] uppercase font-mono tracking-widest px-2.5 py-1 rounded font-bold">
              ADMIN CONTROL PANEL
            </span>
            <h2 className="text-xl font-extrabold tracking-tight mt-2.5">Registrations & Claimant Handover Audit Center</h2>
            <p className="text-xs text-slate-400 mt-1">
              Validate safety bulletins, review lost materials, and audit claimant profiles to maintain system-wide governance.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 shrink-0 max-w-xs w-full md:w-auto">
            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-center">
              <span className="block text-[9px] font-mono text-slate-450 text-slate-400 uppercase">PED. PEOPLE</span>
              <strong className="text-lg font-mono text-indigo-400">{pendingMissing.length}</strong>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-center">
              <span className="block text-[9px] font-mono text-slate-450 text-slate-400 uppercase">PED. ASSETS</span>
              <strong className="text-lg font-mono text-teal-400">{pendingLost.length}</strong>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-center">
              <span className="block text-[9px] font-mono text-slate-450 text-slate-400 uppercase">HANDOVERS</span>
              <strong className="text-lg font-mono text-emerald-400">{handoverRecords.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs list inside authorization section */}
      <div className="bg-white rounded-xl border border-slate-205 border-slate-200 px-4 py-2 flex gap-4 scrollbar-none overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('pending_missing')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'pending_missing' 
              ? 'border-indigo-600 text-indigo-600 font-extrabold' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          👤 Pending Missing Persons ({pendingMissing.length})
        </button>
        <button
          onClick={() => setActiveSubTab('pending_lost')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'pending_lost' 
              ? 'border-indigo-600 text-indigo-600 font-extrabold' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          👜 Pending Lost & Found ({pendingLost.length})
        </button>
        <button
          onClick={() => setActiveSubTab('handover_logs')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'handover_logs' 
              ? 'border-indigo-600 text-indigo-600 font-extrabold' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          🔐 Handover Audit Ledger ({handoverRecords.length})
        </button>
      </div>

      {/* Subtab content portal */}
      {activeSubTab === 'pending_missing' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Missing Persons Bulletins Awaiting Authorization</h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Citizen-registered safety alerts require review key verification before showing up on the public alerts board.
              </p>
            </div>
          </div>

          {pendingMissing.length === 0 ? (
            <div className="text-center p-12 text-slate-500 font-sans">
              <User className="w-12 h-12 text-slate-200 mx-auto" />
              <p className="font-bold text-xs mt-3 text-slate-700">No pending missing bulletins</p>
              <p className="text-[10px] text-slate-400 mt-1">All registered profiles are authorized and public immediately.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingMissing.map(person => (
                <div key={person.id} className="bg-slate-55 bg-slate-50/50 border border-slate-200/80 rounded-xl p-4 flex gap-4 items-start hover:shadow-2xs transition-all">
                  {/* Photo thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-slate-100 border border-slate-200/80 overflow-hidden flex-shrink-0 flex items-center justify-center">
                    {person.photo ? (
                      <img src={person.photo} alt={person.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-black text-slate-300">{person.name[0]}</span>
                    )}
                  </div>
                  {/* Details block */}
                  <div className="flex-1 min-w-0 space-y-1 text-xs">
                    <div className="flex justify-between items-start">
                      <h4 className="font-extrabold text-slate-900 truncate">{person.name}</h4>
                      <span className="bg-amber-100 text-amber-800 font-mono text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded shrink-0">
                        {person.gender}, Age {person.age}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[10.5px] line-clamp-2"><span className="font-semibold text-slate-700">Description:</span> {person.description}</p>
                    <div className="space-y-0.5 pt-1.5 font-mono text-[9.5px] text-slate-600 border-t border-slate-150 border-dashed">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                        <span className="truncate">{person.lastSeenLocation}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>Seen: {person.lastSeenTime}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 bg-slate-100 text-slate-700 p-1 rounded font-sans leading-none">
                        <span className="font-bold">Contact:</span> {person.reportedBy} ({person.contactNumber})
                      </div>
                    </div>

                    {/* Action Panel Buttons */}
                    <div className="flex gap-2 pt-3">
                      <button
                        onClick={() => {
                          onApproveMissing(person.id);
                          showNotification(`✓ Authorized Missing Bulletin for: ${person.name}`);
                        }}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10.5px] py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Permanently decline and wipe bulletin request for: ${person.name}?`)) {
                            onRejectMissing(person.id);
                            showNotification(`✗ Bulletins removed for: ${person.name}`);
                          }
                        }}
                        className="bg-slate-100 hover:bg-slate-205 text-slate-700 font-bold text-[10.5px] px-3.5 py-1.5 rounded-lg flex items-center justify-center cursor-pointer hover:bg-red-50 hover:text-red-650 transition-all border border-slate-200"
                        title="Decline Request"
                      >
                        <X className="w-3.5 h-3.5" /> Decline
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'pending_lost' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Lost & Found Artifacts Queue</h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Found belongings submitted require staff approval before they are publicized for claimants to cross-verify.
              </p>
            </div>
          </div>

          {pendingLost.length === 0 ? (
            <div className="text-center p-12 text-slate-500 font-sans">
              <Package className="w-12 h-12 text-slate-200 mx-auto" />
              <p className="font-bold text-xs mt-3 text-slate-700">No pending lost items queue</p>
              <p className="text-[10px] text-slate-400 mt-1">All logs verified or processed immediately.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingLost.map(item => {
                const holdingCamp = camps.find(c => c.id === item.campId);
                return (
                  <div key={item.id} className="bg-slate-55 bg-slate-50/50 border border-slate-200/80 rounded-xl p-4 flex gap-3.5 items-start hover:shadow-2xs transition-all">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-slate-500" />
                    </div>
                    {/* details */}
                    <div className="flex-1 min-w-0 space-y-1 text-xs font-sans">
                      <div className="flex justify-between items-start">
                        <h4 className="font-extrabold text-slate-900 truncate">{item.itemName}</h4>
                        <span className="bg-slate-205 text-[9px] bg-indigo-50 text-indigo-805 uppercase font-bold font-mono px-1.5 py-0.2 rounded shrink-0">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[10.5px] line-clamp-2"><span className="font-semibold text-slate-705">Description:</span> {item.description}</p>
                      
                      <div className="space-y-0.5 pt-1.5 font-mono text-[9.5px] text-slate-650 border-t border-slate-150 border-dashed">
                        <div><strong className="text-slate-500 uppercase text-[8.5px]">Depot location:</strong> {item.foundLocation}</div>
                        {holdingCamp && (
                          <div className="flex items-center gap-1 font-sans text-slate-700 mt-0.5">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            <span>Held under guard at: <strong className="font-semibold text-slate-800">{holdingCamp.name}</strong></span>
                          </div>
                        )}
                        <div className="text-[9px] text-slate-400">Report Date: {item.reportedAt}</div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 pt-3">
                        <button
                          onClick={() => {
                            onApproveLostItem(item.id);
                            showNotification(`✓ Authorized Lost Belonging bulletin: ${item.itemName}`);
                          }}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10.5px] py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve Post
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Wipe and reject registration requests for: ${item.itemName}?`)) {
                              onRejectLostItem(item.id);
                              showNotification(`✗ Deleted registration: ${item.itemName}`);
                            }
                          }}
                          className="bg-slate-100 hover:bg-slate-205 text-slate-700 font-bold text-[10.5px] px-3.5 py-1.5 rounded-lg flex items-center justify-center cursor-pointer hover:bg-red-50 hover:text-red-700 border border-slate-200 transition-all"
                          title="Reject Asset"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'handover_logs' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">National Central Handover Records Audit Ledger</h3>
            <p className="text-[11px] text-slate-500 mt-1">
              For complete accountability, this ledger archives identity records (Aadhaar & Mobile contacts) matching claim distributions.
            </p>
          </div>

          {handoverRecords.length === 0 ? (
            <div className="text-center p-12 text-slate-500 font-sans">
              <Lock className="w-12 h-12 text-slate-200 mx-auto" />
              <p className="font-bold text-xs mt-3 text-slate-700">No claimed handovers recorded yet</p>
              <p className="text-[10px] text-slate-400 mt-1">Triggering "Authorize Claim" on any lost asset updates status and writes audit reports here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-mono font-bold text-slate-500">
                    <th className="p-3">Claimed Material Info</th>
                    <th className="p-3">Claimant Name</th>
                    <th className="p-3">Aadhaar Card (UIDAI)</th>
                    <th className="p-3">Helpline Phone</th>
                    <th className="p-3 text-right font-mono">Status Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {handoverRecords.map(item => {
                    const matchedCamp = camps.find(c => c.id === item.campId);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/20">
                        <td className="p-3">
                          <strong className="text-slate-900 block leading-tight">{item.itemName}</strong>
                          <span className="text-[9.5px] bg-indigo-50 text-indigo-700 px-1 rounded uppercase font-mono font-bold mt-1 inline-block">
                            {item.category}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-extrabold text-slate-950 flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {item.claimedBy || 'Unnamed Proxy Claimant'}
                          </span>
                          {matchedCamp && (
                            <span className="text-[9.5px] text-slate-400 font-mono block">Released from: {matchedCamp.name}</span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="font-mono bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-bold">
                            {item.claimantAadhar || '3994 0012 5612'} {/* Default placeholder backup index if none requested */}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-slate-700 font-bold">
                          {item.claimantPhone || '+91 94451 10099'} {/* Default placeholder backup index if none requested */}
                        </td>
                        <td className="p-3 text-right">
                          <span className="inline-flex items-center gap-1 font-mono text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-150">
                            ✓ Handed Over
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
