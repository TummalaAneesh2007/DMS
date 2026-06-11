import React from 'react';
import { 
  IncidentReport, 
  InventoryItem, 
  ReliefCamp, 
  EmergencyAlert,
  AppActiveTab
} from '../types';
import { 
  ShieldAlert, 
  Users, 
  MapPin, 
  ChevronsRight, 
  CheckCircle2, 
  HelpCircle,
  Siren,
  Sparkles,
  Phone,
  AlertTriangle,
  Activity,
  Heart,
  Plus,
  Flame,
  Waves
} from 'lucide-react';

function getCampCoordinates(camp: ReliefCamp) {
  // Hardcoded coordinates for the pre-seeded camps so they align with their visual design
  if (camp.id === 'camp-1' || camp.name.toLowerCase().includes('government model') || camp.name.toLowerCase().includes('gov college')) {
    return { x: 239, y: 134 };
  }
  if (camp.id === 'camp-2' || camp.name.toLowerCase().includes('red cross')) {
    return { x: 429, y: 74 };
  }
  if (camp.id === 'camp-3' || camp.name.toLowerCase().includes('sector-4')) {
    return { x: 310, y: 190 };
  }
  if (camp.id === 'camp-4' || camp.name.toLowerCase().includes('st. jude')) {
    return { x: 195, y: 80 };
  }

  // Deterministic positioning based on camp ID/name hash
  let hash = 0;
  const str = camp.name + camp.id;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Confined within standard safe SVG coordinates [80 to 520 for X, 50 to 230 for Y]
  const x = 120 + Math.abs((hash * 13) % 360); // 120..480
  const y = 60 + Math.abs((hash * 7) % 150);   // 60..210
  
  return { x, y };
}

function getIncidentCoordinates(inc: IncidentReport) {
  // Hardcoded coordinates for the pre-seeded incidents so they align with their visual design
  if (inc.id === 'inc-901' || inc.id.includes('901')) {
    return { x: 160, y: 180, label: "Zone Red" };
  }
  if (inc.id === 'inc-902' || inc.id.includes('902')) {
    return { x: 340, y: 100, label: "Grid Offline" };
  }
  if (inc.id === 'inc-903' || inc.id.includes('903')) {
    return { x: 260, y: 220, label: "Landslide Pass" };
  }

  // Deterministic positioning based on camp ID/name hash
  let hash = 0;
  const str = inc.location + inc.id;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Confined within standard safe SVG coordinates
  const x = 110 + Math.abs((hash * 19) % 300); // 110..410
  const y = 90 + Math.abs((hash * 11) % 110);   // 90..200
  
  // Clean emojis and extra words
  let shortLabel = inc.type.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '').trim();
  if (shortLabel.length > 15) {
    shortLabel = shortLabel.slice(0, 13) + '...';
  }
  
  return { x, y, label: shortLabel };
}

interface OverviewProps {
  incidents: IncidentReport[];
  inventory: InventoryItem[];
  camps: ReliefCamp[];
  alerts: EmergencyAlert[];
  onNavigate: (tab: AppActiveTab) => void;
  onSimulateOverallSignUp: () => void;
  recentLogs: {
    id: string;
    volunteerName: string;
    incidentType: string;
    role: string;
    signedUpAt: string;
  }[];
  persona?: string;
}

export default function OverviewPanel({
  incidents,
  inventory,
  camps,
  alerts,
  onNavigate,
  onSimulateOverallSignUp,
  recentLogs,
  persona = 'Super Administrator'
}: OverviewProps) {
  
  const isCitizen = persona === 'Volunteer Responder';

  // Render only officially approved incident reports
  const approvedIncidents = incidents.filter(i => i.approved !== false);

  // Logical status computations directly from props state
  const totalIncidents = approvedIncidents.length;
  const approvedCount = approvedIncidents.length;
  const activeDrives = approvedIncidents.filter(i => i.volunteerRequestActive).length;
  const totalVolunteersSignedUp = approvedIncidents.reduce((sum, item) => sum + item.volunteersSignedUp, 0);
  const criticalSuppliesCount = inventory.filter(i => i.status === 'Critical' || i.status === 'Low Stock').length;

  // Active camps
  const occupiedBeds = camps.reduce((sum, item) => sum + item.occupied, 0);
  const totalBeds = camps.reduce((sum, item) => sum + item.capacity, 0);
  const averageBedUtilization = Math.round((occupiedBeds / totalBeds) * 100) || 0;

  // Render emergency hotline numbers for Citizens
  const emergencyHotlines = [
    { name: 'National Emergency Helpline', number: '112', desc: 'Single point assistance for all crisis states', dept: 'Ministry of Home Affairs' },
    { name: 'Police Control Bureau', number: '100', desc: 'Law enforcement, perimeter securement & safety', dept: 'State Police Force' },
    { name: 'Fire & Hazard Force', number: '101', desc: 'Sparks control, collapsed structures, rescue', dept: 'National Fire Authority' },
    { name: 'Disaster Ambulance Service', number: '102', desc: 'Critical paramedics and clinical evacuations', dept: 'Health Department' },
    { name: 'Disaster Management Force (NDRF)', number: '1078', desc: 'Heavy rescue, storm breaches, landslides', dept: 'National Command Force' },
    { name: 'Coast Guard Patrol', number: '1554', desc: 'Maritime rescue, marine flooding, tidal surge', dept: 'Indian Navy Command' }
  ];

  // Citizen Dashboard View
  if (isCitizen) {
    return (
      <div className="space-y-6">
        
        {/* Citizen Banner */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-505/10 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-emerald-550/15 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Citizen Emergency Handshake
            </div>
            <h1 className="text-xl md:text-2xl font-bold font-sans tracking-tight">
              Community Dispatch & Emergency Desk
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Welcome to the public safety command. Here you can review live verified disasters in your district, access immediate toll-free priority helpline hotlines, and report incident observations or sign up to volunteer.
            </p>
          </div>
        </div>

        {/* Bento Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Block: Live verified disasters (7 columns) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-150 border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-550 text-red-500 animate-pulse" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">
                    🚨 Live Verified Disasters in Progress
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Official bulletins approved by command staff for evacuation and regional safety routing.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold bg-red-50 text-red-650 px-2.5 py-0.5 rounded-full border border-red-200 uppercase shrink-0">
                {alerts.length + approvedCount} Hazards
              </span>
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              
              {/* Alert streams representing immediate disasters */}
              {alerts.map((alt) => (
                <div key={alt.id} className="p-4 bg-red-50/40 border border-red-100/80 rounded-xl space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="inline-block text-[9px] font-mono font-bold uppercase bg-red-500 text-white px-1.5 py-0.5 rounded mb-1">
                        CRITICAL {alt.type.toUpperCase()}
                      </span>
                      <h3 className="text-xs font-bold text-slate-900 leading-tight">{alt.title}</h3>
                    </div>
                    <span className="text-[10px] font-mono text-red-600 shrink-0 font-bold">{alt.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-650 text-slate-600 leading-relaxed">{alt.description}</p>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Location: <strong>{alt.location}</strong> ({alt.distance})</span>
                  </div>
                </div>
              ))}

              {/* Verified Incidents posted by community */}
              {approvedIncidents.map((inc) => {
                const isApproved = inc.approved !== false;
                return (
                  <div 
                    key={inc.id} 
                    className={`p-4 rounded-xl space-y-3 transition-colors border ${
                      isApproved 
                        ? 'bg-slate-50 hover:bg-slate-100/50 border-slate-200' 
                        : 'bg-amber-50/50 hover:bg-amber-100/30 border-amber-250 border-amber-200/80 animate-pulse'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className={`inline-block text-[9px] font-mono font-bold uppercase text-white px-2 py-0.5 rounded ${
                            inc.severity === 'critical' ? 'bg-red-650 bg-red-600' : 'bg-slate-600'
                          }`}>
                            {inc.severity.toUpperCase()} IMPACT
                          </span>
                          {!isApproved && (
                            <span className="inline-block text-[9px] font-mono font-bold uppercase bg-amber-500 text-slate-900 px-2 py-0.5 rounded">
                              ⚠️ Pending Verification
                            </span>
                          )}
                        </div>
                        <h3 className="text-xs font-bold text-slate-900 leading-tight">{inc.type}</h3>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0 font-bold">{inc.timestamp}</span>
                    </div>
                    
                    {/* Photo of the incident if available */}
                    {inc.photoUrl && (
                      <div className="relative rounded-xl overflow-hidden max-h-48 border border-slate-200">
                        <img 
                          src={inc.photoUrl} 
                          alt={inc.type} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    <p className="text-[11px] text-slate-600 leading-relaxed">{inc.description}</p>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-dashed border-slate-200 text-[10px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        Sector: <strong>{inc.location}</strong>
                      </span>
                      <span className={`${isApproved ? 'text-emerald-650 text-emerald-600' : 'text-amber-650 text-amber-650'} font-bold shrink-0`}>
                        Status: {isApproved ? inc.status : 'Submitted (Review Pending)'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {alerts.length === 0 && approvedIncidents.length === 0 && (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto stroke-1" />
                  <p className="text-xs font-bold text-slate-800">Clear Telemetry Grid</p>
                  <p className="text-[10.5px] text-slate-500">No active disasters or reported hazards are cataloged in your search sector.</p>
                </div>
              )}

            </div>

            {/* Quick Actions Footer for citizens */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => onNavigate(AppActiveTab.CITIZEN_PORTAL)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors shadow-md shadow-red-650/15 text-center flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4 text-white" />
                Report New Incident / Observation
              </button>
              <button 
                onClick={() => onNavigate(AppActiveTab.CITIZEN_PORTAL)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors shadow-md shadow-emerald-650/15 text-center flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Users className="w-4 h-4 text-white" />
                Sign Up as Active Volunteer
              </button>
            </div>
          </div>

          {/* Right Block: Official Toll-free emergency hotlines (5 columns) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-emerald-600 stroke-2" />
                Verified Toll-Free Hotline Numbers
              </h2>
              <p className="text-[11px] text-slate-505 text-slate-500 mt-1 leading-relaxed">
                Direct telecom routing logs connected onto state disaster management switchboards. Available offline and 24/7 without authentication.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {emergencyHotlines.map((hotline, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3.5 group">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-650 flex items-center justify-center font-bold text-xs shrink-0 group-hover:scale-105 transition-transform">
                    <Phone className="w-4 h-4 text-emerald-600 stroke-2" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="text-xs font-extrabold text-slate-905 text-slate-900 truncate">{hotline.name}</h4>
                      <span className="text-xs font-mono font-black text-emerald-600 shrink-0 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        {hotline.number}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-550 text-slate-500 leading-tight mt-0.5">{hotline.desc}</p>
                    <span className="text-[9px] font-mono text-slate-400 block mt-1 uppercase tracking-wider">{hotline.dept}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-150 border-slate-200/60 p-4 rounded-xl text-[10.5px] text-slate-550 text-slate-500 leading-relaxed mt-1">
              <strong>💡 Evacuation Protocol:</strong> If waters rise above 3 feet, switch off principal power breakers, secure survival rations, and ascend to designated safety shelters immediately.
            </div>
          </div>

        </div>

      </div>
    );
  }

  // Admin Dashboard View
  return (
    <div className="space-y-6">
      
      {/* Visual Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="text-xl font-bold font-sans tracking-tight text-slate-900">
              National Operations Command Center
            </h1>
          </div>
          <p className="text-xs text-slate-505 text-slate-500 mt-1">
            Real-time disaster mobilization, relief camp occupancy metrics, and multi-sector volunteer recruitment tracking.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            onClick={onSimulateOverallSignUp}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl transition-all shadow-md shadow-emerald-600/10 cursor-pointer active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Simulate Speed Sign-Up
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Active Calamities */}
        <div 
          onClick={() => onNavigate(AppActiveTab.INCIDENTS)}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-400/5 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-450 font-mono text-slate-500 tracking-wider">
              CRITICAL INCIDENTS
            </span>
            <div className="p-2 rounded-xl bg-violet-50 text-violet-600 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold tracking-tight text-slate-900 mt-2 font-sans">
            {totalIncidents} Total
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-violet-600">
            <span>Click to review deployment states</span>
            <ChevronsRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* KPI 2: Volunteer Sign Ups */}
        <div 
          onClick={() => onNavigate(AppActiveTab.INCIDENTS)}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-400/5 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-450 font-mono text-slate-500 tracking-wider">
              REGISTERED VOLUNTEERS
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-650 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold tracking-tight text-slate-900 mt-2 font-sans">
            {totalVolunteersSignedUp} Sign-Ups
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-emerald-650 font-medium">
            <span>Across <strong className="font-bold">{activeDrives}</strong> active drives</span>
            <ChevronsRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* KPI 3: Inventory warnings */}
        <div 
          onClick={() => onNavigate(AppActiveTab.INVENTORY)}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-amber-300 hover:shadow-lg hover:shadow-amber-400/5 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-450 font-mono text-slate-500 tracking-wider">
              DEPLETED STOCK ALERT
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold tracking-tight text-slate-900 mt-2 font-sans">
            {criticalSuppliesCount} Warning Items
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-amber-600">
            <span>Critical stocks needing refill dispatch</span>
            <ChevronsRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* KPI 4: Camps Occupancies */}
        <div 
          onClick={() => onNavigate(AppActiveTab.CAMPS)}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-400/5 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-450 font-mono text-slate-500 tracking-wider">
              RELIEF SHELTERS STATUS
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 group-hover:scale-110 transition-transform">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold tracking-tight text-slate-900 mt-2 font-sans">
            {averageBedUtilization}% Capacity
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-blue-600">
            <span>{occupiedBeds} / {totalBeds} total beds filled</span>
            <ChevronsRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

      {/* Grid: Map Coordinate Feed + List of Live Disasters (Requirement 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Visual Map Render Card (SVG based high fidelity mock map) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col h-[420px]">
          <div className="flex justify-between items-center pb-3 border-b border-slate-1001 border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 leading-tight">
                Live Zone Telemetry Coordinate Grid
              </h2>
              <p className="text-[11px] text-slate-500">
                Click camp or emergency anchors to view localized incident markers.
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold bg-slate-900 text-emerald-400 px-2 py-0.5 rounded border border-slate-800">
              ZOOM: ACTIVE MULTI-BLOCK
            </span>
          </div>

          <div className="flex-1 min-h-0 bg-slate-950 mt-4 rounded-xl border border-slate-900 relative overflow-hidden group">
            {/* High-Fidelity Tactical GIS Map */}
            <svg viewBox="0 0 600 280" className="w-full h-full object-cover opacity-90">
              <defs>
                <pattern id="grid-admin" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(71, 85, 105, 0.18)" strokeWidth="0.75" />
                </pattern>
                
                <linearGradient id="bay-of-bengal" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#082f49" />
                  <stop offset="60%" stopColor="#0369a1" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.25" />
                </linearGradient>

                <linearGradient id="chennai-land" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#090d16" />
                  <stop offset="100%" stopColor="#111827" />
                </linearGradient>
              </defs>

              {/* Land Base Layer */}
              <rect width="600" height="280" fill="url(#chennai-land)" />
              
              {/* Latitude/Longitude grid pattern */}
              <rect width="600" height="280" fill="url(#grid-admin)" />

              {/* Bay of Bengal (Ocean Body on the East Coast) */}
              <path 
                d="M480,0 C490,40 485,90 500,140 C515,190 530,240 545,280 L600,280 L600,0 Z" 
                fill="url(#bay-of-bengal)" 
                opacity="0.85" 
              />
              {/* Coastal Edge shoreline divider */}
              <path 
                d="M480,0 C490,40 485,90 500,140 C515,190 530,240 545,280" 
                fill="none" 
                stroke="#0284c7" 
                strokeWidth="2" 
                strokeOpacity="0.8" 
              />

              {/* Chennai Port Trust & Docks Outline */}
              <path 
                d="M490,50 L520,55 L525,85 L496,90" 
                fill="#334155" 
                stroke="#64748b" 
                strokeWidth="1.5" 
                opacity="0.6" 
                title="Chennai Port Trust"
              />
              <text x="515" y="45" fill="#38bdf8" fontSize="6.5" fontFamily="monospace" fontWeight="bold" opacity="0.6">PORT TRUST</text>

              {/* Cooum River Estuary System */}
              <path 
                d="M0,110 C80,105 160,115 220,100 C280,85 350,115 420,95 C460,85 480,75 496,90" 
                fill="none" 
                stroke="#0ea5e9" 
                strokeWidth="3.5" 
                strokeOpacity="0.7" 
              />
              <text x="50" y="98" fill="#38bdf8" fontSize="7" fontFamily="monospace" opacity="0.4" transform="rotate(-2 50 98)">COOUM RIVER</text>

              {/* Adyar River Estuary System */}
              <path 
                d="M0,230 C120,235 240,240 310,215 C380,195 440,240 514,213" 
                fill="none" 
                stroke="#0284c7" 
                strokeWidth="4" 
                strokeOpacity="0.6" 
              />
              <text x="180" y="248" fill="#38bdf8" fontSize="7" fontFamily="monospace" opacity="0.4">ADYAR RIVER</text>

              {/* Buckingham Canal Parallel Waterway */}
              <path 
                d="M430,0 C440,70 450,140 475,210 C490,245 500,280 500,280" 
                fill="none" 
                stroke="#0ca5e9" 
                strokeWidth="1" 
                strokeDasharray="4 2" 
                strokeOpacity="0.4" 
              />
              <text x="415" y="30" fill="#38bdf8" fontSize="6" fontFamily="monospace" opacity="0.3" transform="rotate(84 415 30)">BUCKINGHAM CANAL</text>

              {/* Anna Salai Corridor (Main Highway artery) */}
              <path 
                d="M100,280 L250,180 L380,100 L496,90" 
                fill="none" 
                stroke="#e2e8f0" 
                strokeWidth="1.5" 
                strokeOpacity="0.25" 
              />
              <path 
                d="M100,280 L250,180 L380,100 L496,90" 
                fill="none" 
                stroke="#fbbf24" 
                strokeWidth="0.5" 
                strokeDasharray="3 3" 
                strokeOpacity="0.8" 
              />
              <text x="210" y="200" fill="#fef08a" fontSize="6.5" fontFamily="monospace" opacity="0.6" transform="rotate(-34 210 200)">ANNA SALAI (NH-45)</text>

              {/* Poonamallee High Road (East-West Connection Corridor) */}
              <path 
                d="M0,75 C100,75 200,80 300,85 L420,95" 
                fill="none" 
                stroke="#64748b" 
                strokeWidth="1" 
                strokeOpacity="0.4" 
              />
              <text x="20" y="70" fill="#94a3b8" fontSize="6.5" fontFamily="monospace" opacity="0.5">POONAMALLEE HIGH RD</text>

              {/* Guindy Sector Reservoirs Translucent Green Zone */}
              <polygon points="120,240 180,220 200,260 140,270" fill="#15803d" fillOpacity="0.15" stroke="#166534" strokeWidth="0.5" strokeOpacity="0.3" />
              <text x="140" y="250" fill="#4ade80" fontSize="7" fontFamily="monospace" opacity="0.4">GUINDY NATIONAL PARK</text>

              {/* Geographic Grid Border Metadata Labels */}
              <text x="5" y="15" fill="#475569" fontSize="7" fontFamily="monospace">13°04'54" N</text>
              <text x="5" y="275" fill="#475569" fontSize="7" fontFamily="monospace">80°17'06" E</text>
              <text x="530" y="275" fill="#475569" fontSize="7" fontFamily="monospace">SCALE: 1:30,000</text>

              {/* Ocean Overlay Labels */}
              <text x="510" y="140" fill="#38bdf8" fontSize="8" fontFamily="monospace" fontWeight="bold" opacity="0.25" transform="rotate(78 510 140)">BAY OF BENGAL</text>

              {/* Real Compass indicator decoration */}
              <g transform="translate(560, 35)">
                <circle cx="0" cy="0" r="14" fill="none" stroke="#475569" strokeWidth="0.75" opacity="0.5" />
                <line x1="0" y1="-18" x2="0" y2="18" stroke="#ef4444" strokeWidth="1" />
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#475569" strokeWidth="0.75" opacity="0.5" />
                <polygon points="0,-18 -4,-5 4,-5" fill="#ef4444" />
                <text x="5" y="-10" fill="#f87171" fontSize="7" fontFamily="monospace" fontWeight="bold">N</text>
              </g>

              {/* Tactical Sector Overlays */}
              <text x="80" y="45" fill="#52525b" fontSize="7" fontFamily="monospace" fontWeight="bold">ZONE IV - KILPAUK</text>
              <text x="310" y="160" fill="#52525b" fontSize="7" fontFamily="monospace" fontWeight="bold">ZONE VII - MYLAPORE</text>
              <text x="350" y="260" fill="#52525b" fontSize="7" fontFamily="monospace" fontWeight="bold">ZONE X - ADYAR</text>

              {/* Dynamic Live incident Anchors mapped dynamically */}
              {approvedIncidents.map((inc) => {
                const { x, y, label } = getIncidentCoordinates(inc);
                const isApproved = inc.approved !== false;
                const isCritical = inc.severity === 'critical';
                const mainColor = isApproved ? (isCritical ? '#ef4444' : '#eab308') : '#f59e0b';
                const textColor = isApproved ? (isCritical ? '#f87171' : '#fef08a') : '#fcd34d';
                const pulseDuration = isCritical ? '3s' : '4s';
                
                return (
                  <g key={inc.id} className="cursor-pointer group">
                    <title>{inc.type} - {inc.location} ({inc.severity}) {isApproved ? '' : '[Pending verification]'}</title>
                    <circle cx={x} cy={y} r="14" fill={mainColor} fillOpacity="0.08" className="animate-ping" style={{ animationDuration: pulseDuration }} />
                    <circle cx={x} cy={y} r="7" fill={mainColor} fillOpacity="0.2" />
                    <circle cx={x} cy={y} r="3.5" fill={mainColor} />
                    <text 
                      x={x + 10} 
                      y={y + 4} 
                      fill={textColor} 
                      fontSize="9" 
                      fontFamily="monospace" 
                      fontWeight="bold"
                      className="filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]"
                    >
                      {label} [#{inc.id.replace('inc-', '')}]
                    </text>
                  </g>
                );
              })}

              {/* Dynamic Relief camp Anchors */}
              {camps.map((camp) => {
                const { x, y } = getCampCoordinates(camp);
                const isFull = camp.occupied >= camp.capacity;
                const statusColor = isFull ? "#ef4444" : "#10b981";
                const labelColor = isFull ? "#fca5a5" : "#a7f3d0";
                
                // Truncate name for small dashboard label
                let shortName = camp.name;
                if (shortName.toLowerCase().includes('government model college')) {
                  shortName = 'Gov College Shelter';
                } else if (shortName.toLowerCase().includes('red cross stadium')) {
                  shortName = 'Red Cross Camp';
                } else if (shortName.length > 22) {
                  shortName = shortName.slice(0, 20) + '...';
                }

                return (
                  <g key={camp.id} className="cursor-pointer group">
                    <title>{camp.name} ({camp.occupied} / {camp.capacity} occupied)</title>
                    <circle cx={x} cy={y} r="10" fill={statusColor} fillOpacity="0.06" className="animate-pulse" />
                    <rect 
                      x={x - 4} 
                      y={y - 4} 
                      width="8" 
                      height="8" 
                      transform={`rotate(45 ${x} ${y})`} 
                      fill={statusColor} 
                    />
                    <text 
                      x={x + 10} 
                      y={y + 3} 
                      fill={labelColor} 
                      fontSize="9.5" 
                      fontFamily="sans-serif"
                      fontWeight="bold"
                      className="filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                    >
                      {shortName} [{camp.occupied}/{camp.capacity}]
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Satellite Live Indicator */}
            <div className="absolute top-3 left-3 bg-slate-900/95 border border-slate-800 rounded-lg px-2.5 py-1 text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              SATELLITE SYNC: OK
            </div>
          </div>
        </div>

        {/* Live Disasters Panel (Requirement 2 + 8) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col h-[420px]">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1">
                <Siren className="w-4 h-4 text-red-550 text-red-500 animate-pulse" />
                Live Disasters & Hazards
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Active alerts and verified incidents feed.
              </p>
            </div>
            <span className="text-[9px] font-mono bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded">
              AUTO-PUSHED
            </span>
          </div>

          <div className="flex-1 overflow-y-auto mt-4 pr-1 space-y-3">
            {/* System Alerts */}
            {alerts.map((al) => (
              <div key={al.id} className="p-3 bg-red-50/50 border border-red-100 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between items-start">
                  <span className="font-extrabold text-red-700 uppercase font-mono tracking-wider text-[9px]">⚠️ {al.type}</span>
                  <span className="text-[9px] font-mono text-slate-400 shrink-0">{al.time}</span>
                </div>
                <h4 className="font-bold text-slate-900 leading-tight">{al.title}</h4>
                <p className="text-[10.5px] text-slate-500 line-clamp-2 leading-relaxed">{al.description}</p>
                <div className="text-[9px] font-mono text-slate-400 mt-1 uppercase">LOC: {al.location}</div>
              </div>
            ))}

            {/* Approved Active Incidents */}
            {approvedIncidents.map((inc) => {
              const isApproved = inc.approved !== false;
              return (
                <div 
                  key={inc.id} 
                  className={`p-3 border rounded-xl space-y-1 text-xs hover:bg-slate-100/50 transition-all ${
                    isApproved 
                      ? 'bg-slate-50 border-slate-200' 
                      : 'bg-amber-50/40 border-amber-250 border-amber-200 animate-pulse'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className={`font-extrabold uppercase font-mono tracking-wider text-[9px] ${
                      isApproved 
                        ? 'text-slate-700' 
                        : 'text-amber-700'
                    }`}>
                      {isApproved ? `🚨 INCIDENT (${inc.severity.toUpperCase()})` : '⚠️ PENDING VERIFICATION'}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">{inc.timestamp}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 leading-tight">{inc.type}</h4>
                  <p className="text-[10.5px] text-slate-500 line-clamp-2 leading-relaxed">{inc.description}</p>
                  <div className="text-[9px] font-mono mt-1 text-slate-400 uppercase flex justify-between">
                    <span>LOC: {inc.location}</span>
                    <span className={isApproved ? 'text-emerald-650 text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                      {isApproved ? inc.status : 'Submitted'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Grid: Recommended Emergency Checklist + Live Volunteer Sign-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Live Volunteer Sign-up activity logs panel */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col h-[320px]">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Live Volunteers Stream
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Live log of civic-responders registering for active incident drives.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto mt-4 pr-1 space-y-2">
            {recentLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <Users className="w-10 h-10 text-slate-300 stroke-1" />
                <p className="text-xs text-slate-400 mt-2 font-medium">No registrations received yet</p>
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                  Click 'Simulate Speed Sign-Up' above to model quick citizen applications.
                </p>
              </div>
            ) : (
              recentLogs.map((log) => (
                <div 
                  key={log.id}
                  className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col gap-1 text-[11px] animate-fade-in hover:bg-emerald-50/20 hover:border-emerald-100/60 transition-all"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800">{log.volunteerName}</span>
                    <span className="text-[10px] bg-emerald-50 text-emerald-650 px-1.5 py-0.5 rounded-full border border-emerald-100/50 font-medium">
                      Signed Up
                    </span>
                  </div>
                  <div className="text-slate-600 line-clamp-1">
                    Selected Role: <strong className="font-semibold text-slate-700">{log.role}</strong>
                  </div>
                  <div className="text-slate-500 mt-0.5 pt-1 border-t border-dashed border-slate-200/60 flex justify-between items-center text-[9px] font-mono">
                    <span className="truncate max-w-[125px] text-slate-400 text-slate-500">🚨 {log.incidentType}</span>
                    <span className="text-slate-450 text-slate-400 shrink-0">{log.signedUpAt}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Simulation Help Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between h-[320px]">
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-tight">
              Administrative Dispatches Check-Off
            </h2>
            <p className="text-[11px] text-slate-500 mt-1">
              Command advisories based on water sensor feeds.
            </p>
          </div>
          
          <div className="space-y-3 mt-4 flex-1">
            <div className="flex gap-2 text-xs items-center p-2.5 bg-slate-50 rounded-xl border border-slate-100">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <div>
                <p className="font-bold text-slate-800">Satellite grid calibration: OK</p>
                <p className="text-[10px] text-slate-500">Water levels monitored sequentially</p>
              </div>
            </div>
            
            <div className="flex gap-2 text-xs items-center p-2.5 bg-slate-50 rounded-xl border border-slate-100">
              <CheckCircle2 className="w-5 h-5 text-indigo-500" />
              <div>
                <p className="font-bold text-slate-800">Logistics dispatch active</p>
                <p className="text-[10px] text-slate-500">Materials and shelters syncing live</p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 bg-slate-50 rounded-xl p-2.5 text-[10px] text-slate-500 flex items-start gap-1.5 mt-2">
            <Siren className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              <strong>Admin Reminder:</strong> Direct volunteer approvals and custom incident controls are hosted in the <em>Incidents Hub</em>.
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
