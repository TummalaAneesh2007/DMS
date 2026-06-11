import React, { useState } from 'react';
import { 
  ReliefCamp 
} from '../types';
import { 
  Home, 
  Phone, 
  MapPin, 
  UserPlus, 
  UserMinus, 
  ShieldCheck, 
  Plus, 
  Grid
} from 'lucide-react';

interface CampProps {
  camps: ReliefCamp[];
  onUpdateCampOccupancy: (campId: string, delta: number) => void;
  onUpdateCampCapacity?: (campId: string, newCapacity: number) => void;
  onAddCamp: (camp: Omit<ReliefCamp, 'id' | 'status'>) => void;
  persona?: string;
}

export default function CampDirectory({
  camps,
  onUpdateCampOccupancy,
  onUpdateCampCapacity,
  onAddCamp,
  persona = 'Super Administrator'
}: CampProps) {
  
  // New camp creation state
  const [showAddCamp, setShowAddCamp] = useState(false);
  const [campName, setCampName] = useState('');
  const [campCap, setCampCap] = useState(500);
  const [campDist, setCampDist] = useState('1.5 km');
  const [campPhone, setCampPhone] = useState('+91 95540 22199');
  const [campServices, setCampServices] = useState<('Food' | 'Medical' | 'Shelter' | 'Clothing' | 'Water')[]>(['Food', 'Water', 'Shelter']);

  // Dynamic Occupants customization state (Requirement 5)
  const [customOccupancy, setCustomOccupancy] = useState<Record<string, string>>({});

  // State to track manual addition of extra bed capacities
  const [manualBedAdd, setManualBedAdd] = useState<Record<string, string>>({});

  const handleCreateCamp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName.trim()) return;

    onAddCamp({
      name: campName.trim(),
      distance: campDist,
      capacity: campCap,
      occupied: 0,
      phone: campPhone,
      services: campServices
    });

    setCampName('');
    setShowAddCamp(false);
  };

  const toggleService = (srv: any) => {
    if (campServices.includes(srv)) {
      setCampServices(campServices.filter(s => s !== srv));
    } else {
      setCampServices([...campServices, srv]);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold font-sans text-slate-950 tracking-tight">
            Relief Shelter camps & Accommodations
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse and monitor active civilian relief camp spaces, bed occupancies, phone lifelines, and emergency service parameters.
          </p>
        </div>
        {persona !== 'Volunteer Responder' && (
          <button
            onClick={() => setShowAddCamp(!showAddCamp)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            {showAddCamp ? 'Cancel Registration' : 'Register New Relief Shelter'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Main Grid List */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="text-xs font-bold text-slate-450 uppercase font-mono tracking-wider text-slate-500">
            Active Evacuation Shelters ({camps.length} total registered)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {camps.map((camp) => {
              const bedsLeft = camp.capacity - camp.occupied;
              const ratioPercent = Math.min(100, Math.round((camp.occupied / camp.capacity) * 100));
              
              const isFull = camp.occupied >= camp.capacity;
              const isAlmostFull = ratioPercent >= 85 && !isFull;
              
              return (
                <div 
                  key={camp.id} 
                  className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-300 transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
                >
                  
                  {/* Status Indicator Corner */}
                  <div className="absolute top-5 right-5">
                    <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                      isFull 
                        ? 'bg-red-50 text-red-500 border-red-100' 
                        : isAlmostFull 
                        ? 'bg-amber-50 text-amber-600 border-amber-100' 
                        : 'bg-emerald-50 text-emerald-650 border-emerald-100'
                    }`}>
                      {isFull ? 'FULL LIMIT' : isAlmostFull ? 'ALMOST FULL' : 'AVAILABLE'}
                    </span>
                  </div>

                  {/* Camp Meta details */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-50 rounded-lg text-slate-650 shrink-0">
                        <Home className="w-4.5 h-4.5 text-slate-600" />
                      </div>
                      <h3 className="text-xs font-extrabold text-slate-900 leading-tight pr-14 line-clamp-2">
                        {camp.name}
                      </h3>
                    </div>
                    
                    <div className="text-[11px] text-slate-505 text-slate-550 flex flex-col gap-1 pt-1.5 font-medium">
                      <p className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> Overlord distance: {camp.distance} and telemetry region 
                      </p>
                      <p className="flex items-center gap-1 text-slate-500">
                        <Phone className="w-3.5 h-3.5 text-slate-400" /> hotline: <strong className="font-semibold text-slate-700">{camp.phone}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Bed Utilization Bar */}
                  <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-semibold text-slate-700">Bed Space Capacity</span>
                      <span className="font-mono font-bold text-slate-900">
                        {camp.occupied} / {camp.capacity} beds occupied
                      </span>
                    </div>

                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${isFull ? 'bg-red-500' : isAlmostFull ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${ratioPercent}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[9.5px] text-slate-400 font-mono">
                      <span>{ratioPercent}% of bed spaces assigned</span>
                      <span>{bedsLeft} beds clear</span>
                    </div>
                  </div>

                  {/* Amenities / Services Offered */}
                  <div className="flex flex-wrap gap-1.5">
                    {camp.services.map((srv) => (
                      <span 
                        key={srv} 
                        className="bg-slate-100 text-slate-700 text-[9.5px] font-mono font-bold px-2 py-0.5 rounded"
                      >
                        {srv.toUpperCase()}
                      </span>
                    ))}
                  </div>

                  {/* Direct Occupancy Action triggers for Admin (Requirement 5) */}
                  {persona !== 'Volunteer Responder' && (() => {
                    const currentInputValue = customOccupancy[camp.id] !== undefined 
                      ? customOccupancy[camp.id] 
                      : String(camp.occupied);
                    const parsedValue = currentInputValue === '' ? 0 : parseInt(currentInputValue, 10);
                    const isExceeding = parsedValue > camp.capacity;

                    return (
                      <div className="pt-3 border-t border-slate-150 space-y-2 font-sans">
                        <div className="flex justify-between items-center text-[10px] font-bold font-mono text-slate-500 uppercase leading-none">
                          <span>Set Custom Occupants Count</span>
                          <button 
                            type="button"
                            onClick={() => setCustomOccupancy(prev => ({ ...prev, [camp.id]: String(camp.capacity) }))}
                            className="text-[9px] text-indigo-600/95 font-bold hover:underline cursor-pointer bg-transparent border-0 p-0 leading-none"
                          >
                            Fill Max Bed Cap [{camp.capacity}]
                          </button>
                        </div>
                        
                        <div className="flex gap-2">
                          <div className="relative w-full">
                            <input
                              type="number"
                              min={0}
                              value={currentInputValue}
                              onChange={(e) => {
                                let valStr = e.target.value;
                                // Strip non-digits and leading zeros
                                valStr = valStr.replace(/\D/g, '');
                                if (valStr.length > 1 && valStr.startsWith('0')) {
                                  valStr = valStr.replace(/^0+/, '');
                                }
                                setCustomOccupancy(prev => ({ ...prev, [camp.id]: valStr }));
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
                            />
                          </div>
                          <button
                            disabled={isExceeding}
                            onClick={() => {
                              onUpdateCampOccupancy(camp.id, parsedValue - camp.occupied);
                              setCustomOccupancy(prev => ({ ...prev, [camp.id]: String(parsedValue) }));
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10.5px] px-3 py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Update Beds
                          </button>
                        </div>

                        {/* Always-Available Direct Bed Capacity Addition (Requirement 2) */}
                        <div className="pt-2 mt-1 border-t border-dashed border-slate-150 flex items-center justify-between gap-2.5">
                          <span className="text-[10px] font-bold font-mono text-slate-500 uppercase leading-none">Add Beds Directly</span>
                          <div className="flex gap-1.5">
                            <input
                              type="number"
                              min={1}
                              placeholder="Qty"
                              value={manualBedAdd[camp.id] !== undefined ? manualBedAdd[camp.id] : ''}
                              onChange={(e) => {
                                let valStr = e.target.value.replace(/\D/g, '');
                                setManualBedAdd(prev => ({ ...prev, [camp.id]: valStr }));
                              }}
                              className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-[11px] font-mono text-slate-800 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const amountToAdd = parseInt(manualBedAdd[camp.id] || '0', 10);
                                if (isNaN(amountToAdd) || amountToAdd <= 0) return;
                                if (onUpdateCampCapacity) {
                                  onUpdateCampCapacity(camp.id, camp.capacity + amountToAdd);
                                  setManualBedAdd(prev => ({ ...prev, [camp.id]: '' }));
                                }
                              }}
                              className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[9.5px] py-1 px-2.5 rounded transition-all cursor-pointer whitespace-nowrap"
                            >
                              + Add Beds
                            </button>
                          </div>
                        </div>

                        {/* Error warning and Bed Cap expand options */}
                        {isExceeding && (
                          <div className="bg-red-50/90 border border-red-200 rounded-xl p-3 text-xs space-y-3 animate-fade-in select-none">
                            <p className="font-extrabold text-red-700 leading-tight">
                              ⚠️ I don't have enough beds in this shelter.
                            </p>
                            <p className="text-[10.5px] text-slate-600 leading-normal">
                              You entered <strong className="font-mono text-red-700 font-bold">{parsedValue} occupants</strong>, but the current bed cap is only <strong className="font-mono text-slate-800 font-extrabold">{camp.capacity}</strong>.
                            </p>
                            
                            <div className="flex flex-col gap-2 pt-1 border-t border-dashed border-red-200">
                              <label className="block text-[10px] font-mono font-bold text-red-700 uppercase tracking-wide">
                                Option A: Swift auto-fixes
                              </label>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onUpdateCampCapacity) {
                                      onUpdateCampCapacity(camp.id, parsedValue);
                                    }
                                  }}
                                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] py-1.5 px-2.5 rounded-lg transition-all active:scale-95 cursor-pointer shadow-xs"
                                >
                                  Match capacity to entered [{parsedValue}]
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onUpdateCampCapacity) {
                                      onUpdateCampCapacity(camp.id, parsedValue + 50);
                                    }
                                  }}
                                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] py-1.5 px-2.5 rounded-lg transition-all active:scale-95 cursor-pointer"
                                >
                                  Add {parsedValue - camp.capacity + 50} extra beds
                                </button>
                              </div>
                            </div>

                            <div className="flex flex-col gap-1.5 pt-1 border-t border-dashed border-red-200">
                              <label className="block text-[10px] font-mono font-bold text-red-700 uppercase tracking-wide">
                                Option B: Enter number of beds to increase manually
                              </label>
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <input
                                    type="text"
                                    placeholder="Enter beds to add (e.g. 100)"
                                    value={manualBedAdd[camp.id] || ''}
                                    onChange={(e) => {
                                      let valStr = e.target.value.replace(/\D/g, ''); // positive integer only
                                      if (valStr.length > 1 && valStr.startsWith('0')) {
                                        valStr = valStr.replace(/^0+/, '');
                                      }
                                      setManualBedAdd(prev => ({ ...prev, [camp.id]: valStr }));
                                    }}
                                    className="w-full bg-white border border-red-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const amountToAdd = parseInt(manualBedAdd[camp.id] || '0', 10);
                                    if (isNaN(amountToAdd) || amountToAdd <= 0) return;
                                    if (onUpdateCampCapacity) {
                                      onUpdateCampCapacity(camp.id, camp.capacity + amountToAdd);
                                      // Clear input state for this camp
                                      setManualBedAdd(prev => ({ ...prev, [camp.id]: '' }));
                                    }
                                  }}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] uppercase px-3 py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer shrink-0"
                                >
                                  + Increase Bed Cap
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic creation and policy state column */}
        <div className="space-y-6">
          
          {/* Form Option: Register New Shelter */}
          {showAddCamp && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 animate-fade-in">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-800">
                <Home className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold">Relief Center Intake Core</h3>
              </div>

              <form onSubmit={handleCreateCamp} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-450 uppercase">Shelter / Camp Name</label>
                  <input
                    type="text"
                    required
                    value={campName}
                    onChange={(e) => setCampName(e.target.value)}
                    placeholder="e.g. Nehru Indoor Sports Stadium"
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-450 uppercase">Bed Capacity</label>
                    <input
                      type="number"
                      required
                      value={campCap}
                      onChange={(e) => setCampCap(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-450 uppercase">Distance Marker</label>
                    <input
                      type="text"
                      required
                      value={campDist}
                      onChange={(e) => setCampDist(e.target.value)}
                      placeholder="e.g. 2.1 km"
                      className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-450 uppercase">emergency Hotline Telephone</label>
                  <input
                    type="text"
                    required
                    value={campPhone}
                    onChange={(e) => setCampPhone(e.target.value)}
                    placeholder="e.g. +91 91102 33488"
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Offered Camp Services</label>
                  <div className="grid grid-cols-2 gap-1 text-[11px] bg-slate-950 border border-slate-800 p-2.5 rounded-lg">
                    {['Food', 'Medical', 'Shelter', 'Clothing', 'Water'].map((srv) => (
                      <label key={srv} className="flex items-center gap-1.5 cursor-pointer text-slate-350 hover:text-white transition-colors py-0.5">
                        <input
                          type="checkbox"
                          checked={campServices.includes(srv as any)}
                          onChange={() => toggleService(srv)}
                          className="rounded border-slate-700 bg-slate-900 text-emerald-500 text-xs shrink-0 cursor-pointer"
                        />
                        <span>{srv}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Publish Shelter Live
                </button>
              </form>
            </div>
          )}

          {/* Guidelines on Camp occupancy policies */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3.5 select-none">
            <h4 className="text-xs font-bold text-slate-850">Accommodation Policies</h4>
            <p className="text-[11px] text-slate-505 leading-relaxed text-slate-500">
              Disaster relief shelters operate on dynamic allocation grids. Beds must be checked out immediately when families leave to maintain accurate vacancies.
            </p>
            <div className="text-[10px] bg-indigo-50 text-indigo-755 border border-indigo-100 p-3 rounded-xl leading-relaxed font-semibold text-slate-650">
              📣 <strong>Staff Reminder:</strong> Coordinate directly with the Red Cross Stadium hotlines regularly to sync external military shelter reserves.
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
