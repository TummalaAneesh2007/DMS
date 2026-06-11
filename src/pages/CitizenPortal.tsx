import React, { useState } from 'react';
import { 
  IncidentReport, 
  ReliefCamp, 
  EmergencyAlert 
} from '../types';
import { cloudinaryService } from '../services/cloudinaryService';
import { 
  Siren, 
  MapPin, 
  PhoneCall, 
  UserPlus, 
  AlertTriangle, 
  Search, 
  Compass, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  HeartHandshake, 
  Volume2,
  Building2,
  Activity
} from 'lucide-react';
import { VOLUNTEER_NAMES_POOL } from '../data';

interface CitizenPortalProps {
  incidents: IncidentReport[];
  camps: ReliefCamp[];
  onAddIncident: (incident: Omit<IncidentReport, 'id' | 'timestamp' | 'volunteersSignedUp'>) => void;
  onSimulateSpecificSignUp: (incidentId: string, volunteerName: string, role: string) => void;
  persona?: string;
}

export default function CitizenPortal({
  incidents,
  camps,
  onAddIncident,
  onSimulateSpecificSignUp,
  persona = 'Volunteer Responder'
}: CitizenPortalProps) {
  
  const isStaff = persona !== 'Volunteer Responder';
  
  // Local States
  const [activeSOS, setActiveSOS] = useState<boolean>(false);
  const [sosStatus, setSosStatus] = useState<string>('');
  const [sosTimer, setSosTimer] = useState<number | null>(null);

  // Volunteer Sign-Up Form States
  const [selectedIncidentForSignup, setSelectedIncidentForSignup] = useState<string>('');
  const [volunteerName, setVolunteerName] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [volunteerPhone, setVolunteerPhone] = useState<string>('');
  const [volunteerSkills, setVolunteerSkills] = useState<string>('');
  const [signedUpSuccess, setSignedUpSuccess] = useState<string | null>(null);

  // New Citizen Incident Form States
  const [citizenReportType, setCitizenReportType] = useState<string>('🌊 Coastal Sea Storm Flood');
  const [citizenLocation, setCitizenLocation] = useState<string>('');
  const [citizenCoordinates, setCitizenCoordinates] = useState<string>('12.9750° N, 80.2110° E');
  const [citizenSeverity, setCitizenSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [citizenDesc, setCitizenDesc] = useState<string>('');
  const [citizenPhoto, setCitizenPhoto] = useState<string>('');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState<boolean>(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState<boolean>(false);
  const [reportSuccess, setReportSuccess] = useState<boolean>(false);

  const processFileForUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      showToast('⚠️ Image too large. Max size of 5MB permitted.');
      return;
    }
    try {
      setIsUploadingPhoto(true);
      showToast('📤 Uploading photograph to Cloudinary secure cloud...');
      const uploadedUrl = await cloudinaryService.uploadPhoto(file);
      setCitizenPhoto(uploadedUrl);
      showToast('💖 Image successfully linked and stored on Cloudinary server.');
    } catch (err: any) {
      console.error(err);
      showToast(`❌ Cloudinary error: ${err.message || 'Unable to upload photo'}`);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFileForUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isUploadingPhoto) {
      setIsDraggingPhoto(true);
    }
  };

  const handleDragLeave = () => {
    setIsDraggingPhoto(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    if (isUploadingPhoto) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFileForUpload(file);
    }
  };

  // Camps Finder Filter states
  const [userZoneFilter, setUserZoneFilter] = useState<string>('all');
  const [searchCampsQuery, setSearchCampsQuery] = useState<string>('');

  // Immediate Toast info logs
  const [localToast, setLocalToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setLocalToast(msg);
    setTimeout(() => {
      setLocalToast(null);
    }, 4500);
  };

  // SOS Distress Simulation
  const triggerEmergencySOS = (serviceName: string) => {
    setActiveSOS(true);
    setSosStatus(`Connecting you with NDEA National Emergency ${serviceName} dispatch line...`);
    
    // Simulate real dispatch telemetry sequence
    setTimeout(() => {
      setSosStatus(`Establishing satellite feed. Relaying your secure geocode parameters to central unit...`);
    }, 1500);

    setTimeout(() => {
      setSosStatus(`✓ DISPATCH SENT: ${serviceName} responder crew authorized. Standby, dispatch in transit.`);
    }, 3200);
  };

  // citizen incident submission
  const handleCitizenSubmitIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!citizenLocation.trim() || !citizenDesc.trim()) {
      showToast('⚠️ Please supply at least a location and incident description.');
      return;
    }

    onAddIncident({
      type: citizenReportType,
      severity: citizenSeverity,
      location: citizenLocation.trim(),
      coordinates: citizenCoordinates.trim(),
      description: citizenDesc.trim(),
      status: 'Submitted',
      photoUrl: citizenPhoto || undefined,
      volunteersRequired: 0,
      volunteerRequestActive: false,
      requestedRoles: [],
      recruitmentMessage: ''
    });

    setReportSuccess(true);
    showToast('✓ Your localized incident alert with photo evidence has been routed directly to the Central Emergency Ops dashboard.');
    
    // Clear Form
    setCitizenLocation('');
    setCitizenDesc('');
    setCitizenPhoto('');
    setTimeout(() => {
      setReportSuccess(false);
    }, 5000);
  };

  // Citizen Volunteer Registration
  const handleVolunteerSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncidentForSignup) {
      showToast('⚠️ Please choose an active mobilization event to support.');
      return;
    }
    const targetInc = incidents.find(i => i.id === selectedIncidentForSignup);
    if (targetInc && targetInc.volunteersSignedUp >= targetInc.volunteersRequired) {
      showToast('⚠️ No more sign ups are needed for this incident! Limit reached.');
      return;
    }
    if (!volunteerName.trim()) {
      showToast('⚠️ Please enter your full registration name.');
      return;
    }
    if (!selectedRole) {
      showToast('⚠️ Please choose one of the requested emergency roles.');
      return;
    }

    onSimulateSpecificSignUp(selectedIncidentForSignup, volunteerName.trim(), selectedRole);
    setSignedUpSuccess(`Congratulations ${volunteerName}! You are officially registered for selected role "${selectedRole}"! Check ops logs.`);
    showToast(`✓ Registered volunteer ${volunteerName} for incident drive!`);

    // Reset Form fields
    setVolunteerName('');
    setVolunteerPhone('');
    setVolunteerSkills('');
    setSelectedRole('');
    
    setTimeout(() => {
      setSignedUpSuccess(null);
    }, 6000);
  };

  // Automatically select suitable roles when selected incident changes
  const handleIncidentSelectChange = (id: string) => {
    setSelectedIncidentForSignup(id);
    const matchedInc = incidents.find(i => i.id === id);
    if (matchedInc && matchedInc.requestedRoles && matchedInc.requestedRoles.length > 0) {
      setSelectedRole(matchedInc.requestedRoles[0]);
    } else {
      setSelectedRole('General Relief Helper');
    }
  };

  // Only incidents where recruitment is active AND approved by admin
  const activeDrives = incidents.filter(i => i.volunteerRequestActive && i.approved !== false);

  // Filter camps by simple text and region
  const filteredCamps = camps.filter((camp) => {
    const matchesSearch = camp.name.toLowerCase().includes(searchCampsQuery.toLowerCase()) ||
                          camp.services.some(s => s.toLowerCase().includes(searchCampsQuery.toLowerCase()));
    
    if (userZoneFilter === 'all') return matchesSearch;
    if (userZoneFilter === 'near') return matchesSearch && parseFloat(camp.distance) <= 2.0;
    if (userZoneFilter === 'space') return matchesSearch && (camp.capacity - camp.occupied) > 50;
    return matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Global Local Notification Toasts */}
      {localToast && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border-l-4 border-emerald-500 text-white p-4 rounded-xl shadow-2xl text-xs flex items-center gap-2 max-w-sm animate-fade-in font-sans">
          <span>{localToast}</span>
        </div>
      )}

      {/* Dynamic Portal Header */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="bg-emerald-500/15 text-emerald-400 px-3.5 py-1 text-[10px] font-mono tracking-widest uppercase font-bold rounded-full border border-emerald-500/20">
                Live Public Utility Page
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans text-white">
              Suryamal Citizen Incident & Resource Mobilizer
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              This secure portal serves standard civilian responders. Submit immediate hazard logs, search nearby government relief campsites, browse active volunteer positions, and trigger direct lifelines.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl shrink-0 min-w-[200px] flex flex-col justify-center">
            <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">STATE EMERGENCY STATS</span>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <span className="block text-2xl font-bold font-mono text-emerald-400">
                  {activeDrives.length}
                </span>
                <span className="text-[9px] text-slate-400 font-medium">Active drives</span>
              </div>
              <div>
                <span className="block text-2xl font-bold font-mono text-blue-400">
                  {camps.filter(c => c.status !== 'Full').length}
                </span>
                <span className="text-[9px] text-slate-400 font-medium">Camps Open</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Emergency distress hotline + find nearest campsites block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Distress & SOS Call Block - Left (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-red-650">
              <Siren className="w-5 h-5 text-red-650 animate-pulse text-red-500" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                SOS Emergency Dispatch Panel
              </h2>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              If physical life, shelter structure, or public safety is compromised, trigger simulated satellite communication lines below.
            </p>
          </div>

          {/* Interactive Red Panic Dial Button */}
          <div className="bg-red-50/50 rounded-2xl p-5 border border-red-100 flex flex-col items-center justify-center text-center space-y-4">
            <button
              onClick={() => triggerEmergencySOS('Suryamal Ambulance Services')}
              className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-700 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-red-500/20 cursor-pointer transition-transform duration-100 relative group"
            >
              <span className="absolute inset-x-0 inset-y-0 rounded-full bg-red-500/20 animate-ping group-hover:scale-115" />
              <PhoneCall className="w-8 h-8 animate-bounce" />
            </button>
            <div>
              <span className="text-[10px] font-mono font-bold text-red-600 uppercase">PRESS TO BROADCAST SOS SIGNAL</span>
              <p className="text-xs text-slate-700 font-semibold mt-1">Transmit location to dispatch vehicle</p>
            </div>
          </div>

          {/* SOS Dispatch Feed Output */}
          {activeSOS && (
            <div className="bg-slate-900 text-white rounded-xl p-3.5 text-[11px] font-mono space-y-2 border border-slate-800 animate-slide-up">
              <div className="flex justify-between items-center pb-1 border-b border-slate-800">
                <span className="text-red-400 font-bold">TRANSMISSION ACTIVE</span>
                <button onClick={() => setActiveSOS(false)} className="text-slate-450 hover:text-white font-bold">Cancel</button>
              </div>
              <p className="text-slate-350 leading-relaxed">{sosStatus}</p>
            </div>
          )}

          {/* Hotline Listing */}
          <div className="space-y-2.5">
            <span className="text-[9px] font-mono font-bold text-slate-400 text-slate-500 uppercase tracking-widest block pb-1 border-b border-slate-100">
              Direct Telephony Lifelines
            </span>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div 
                onClick={() => triggerEmergencySOS('National Distress Line')}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer border border-dashed border-slate-200/60"
              >
                <span>National Emergency helpline</span>
                <strong className="font-mono text-slate-900 hover:text-emerald-600">112</strong>
              </div>
              <div 
                onClick={() => triggerEmergencySOS('NDR-Disaster Evac Team')}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer border border-dashed border-slate-200/60"
              >
                <span>Disaster evacuations Hotline</span>
                <strong className="font-mono text-slate-900">1070</strong>
              </div>
              <div 
                onClick={() => triggerEmergencySOS('Primary Health Trauma Center')}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer border border-dashed border-slate-200/60"
              >
                <span>Med Trauma hotline</span>
                <strong className="font-mono text-slate-900">108</strong>
              </div>
            </div>
          </div>

        </div>

        {/* Find Nearest Campsites - Right (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
          <div className="space-y-4">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-650" />
                  Locate Nearest Relief Campsites
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Find close dynamic medical/ration facilities. Enter a query or toggle space constraints.
                </p>
              </div>

              {/* Filtering Controls */}
              <div className="flex items-center gap-1 shrink-0 w-full md:w-auto overflow-x-auto">
                <button
                  onClick={() => setUserZoneFilter('all')}
                  className={`text-[10.5px] px-2.5 py-1 rounded-lg font-bold ${userZoneFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600'}`}
                >
                  All camps
                </button>
                <button
                  onClick={() => setUserZoneFilter('near')}
                  className={`text-[10.5px] px-2.5 py-1 rounded-lg font-bold whitespace-nowrap ${userZoneFilter === 'near' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600'}`}
                >
                  Nearest (&lt; 2km)
                </button>
                <button
                  onClick={() => setUserZoneFilter('space')}
                  className={`text-[10.5px] px-2.5 py-1 rounded-lg font-bold whitespace-nowrap ${userZoneFilter === 'space' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600'}`}
                >
                  High Beds Avail.
                </button>
              </div>
            </div>

            {/* In-app Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchCampsQuery}
                onChange={(e) => setSearchCampsQuery(e.target.value)}
                placeholder="Type service (e.g. food, medical) or shelter center..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* List rendered */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-1">
              {filteredCamps.length === 0 ? (
                <div className="col-span-2 text-center py-10">
                  <span className="text-xs text-slate-400">No campsites match the filter constraints.</span>
                </div>
              ) : (
                filteredCamps.map((camp) => {
                  const bedsLeft = camp.capacity - camp.occupied;
                  const percentFull = Math.round((camp.occupied / camp.capacity) * 100);
                  return (
                    <div 
                      key={camp.id}
                      className="bg-slate-50 hover:bg-slate-100/60 p-4 rounded-xl border border-slate-200/80 hover:border-slate-350 transition-all space-y-3 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start">
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-bold text-slate-900 pr-12 line-clamp-1">{camp.name}</h4>
                          <span className="inline-block text-[9px] font-mono font-bold bg-emerald-50 text-emerald-650 px-1 rounded border border-emerald-100">
                            Proximity: {camp.distance} and telemetry zones
                          </span>
                        </div>
                        {camp.occupied >= camp.capacity ? (
                          <span className="text-[8px] font-bold font-mono bg-red-105 text-red-500 text-red-600 bg-red-50 px-1.5 py-0.5 rounded uppercase">Full</span>
                        ) : (
                          <span className="text-[8px] font-bold font-mono bg-emerald-55 text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded uppercase">{bedsLeft} beds clear</span>
                        )}
                      </div>

                      <div className="text-[11px] space-y-1.5">
                        <div className="flex justify-between text-slate-600">
                          <span>Capacity status</span>
                          <span className="font-semibold text-slate-800 font-mono">{percentFull}% ({camp.occupied}/{camp.capacity})</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${percentFull >= 95 ? 'bg-red-550 bg-red-500' : percentFull >= 85 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${percentFull}%` }}
                          />
                        </div>
                      </div>

                      {/* Amenities Icons */}
                      <div className="flex flex-wrap gap-1">
                        {camp.services.map((srv) => (
                          <span key={srv} className="text-[9px] font-mono text-slate-500 bg-slate-200/60 px-1.5 py-0.2 rounded leading-none">
                            {srv.toLowerCase()}
                          </span>
                        ))}
                      </div>

                      {/* Direct Click Dial simulation */}
                      <div className="flex justify-between items-center text-[10.5px] pt-1.5 border-t border-dashed border-slate-220 text-slate-500">
                        <span>Hotline: <strong className="font-mono text-slate-800">{camp.phone}</strong></span>
                        <a 
                          href={`tel:${camp.phone}`}
                          onClick={(e) => {
                            e.preventDefault();
                            triggerEmergencySOS(`Relief Shelter: ${camp.name}`);
                          }}
                          className="text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-0.5"
                        >
                          <PhoneCall className="w-3 h-3" /> Dial
                        </a>
                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </div>

          <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 text-[10.5px] text-slate-500 mt-4 leading-relaxed flex items-center gap-2">
            <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>
              <strong>Note:</strong> Relocation trucks and search-and-evacuation services route directly from these identified locations. Check in checkouts are simulated live.
            </span>
          </div>

        </div>

      </div>

      {/* Grid: Filing an Incident + Signing Up as a Volunteer */}
      <div className={`grid grid-cols-1 ${isStaff ? 'max-w-xl mx-auto w-full' : 'lg:grid-cols-2'} gap-6 items-start`}>
        
        {/* citizen report an incident form block (Report an Incident) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 w-full">
          <div>
            <div className="flex items-center gap-1.5 text-slate-900">
              <AlertTriangle className="w-5 h-5 text-amber-505 text-amber-500" />
              <h2 className="text-sm font-bold uppercase tracking-tight">Report Local Calamity / Hazard Call</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Encountered a landslide block, downed powerline module, or flooding wavefront? File here. It propagates immediately to Super Admin war screens.
            </p>
          </div>

          {reportSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto stroke-1" />
              <h4 className="text-sm font-bold">Log Record Broadcast Completed</h4>
              <p className="text-xs leading-relaxed">
                Your report has been successfully categorized and uploaded to standard telemetry databases. Emergency responders will verify shortly. Thank you.
              </p>
              <button
                onClick={() => setReportSuccess(false)}
                className="bg-emerald-600 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                File Another Incident
              </button>
            </div>
          ) : (
            <form onSubmit={handleCitizenSubmitIncident} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-550 text-slate-500">Calamity Classification</label>
                <select
                  value={citizenReportType}
                  onChange={(e) => setCitizenReportType(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="🌊 Severe Flooding Coastal Zone">🌊 Sea Storm Surge Inundation</option>
                  <option value="⚡ Substation Spark & Structural Fire">🔥 Downed Substation Fire</option>
                  <option value="⛰️ Expressway Landslide & Rock Debris">⛰️ Clay Silt Landslide</option>
                  <option value="🌀 High Wind Cyclone Structural Damage">🌀 Cyclone Structural Breaches</option>
                  <option value="⚠️ Immediate Roadblock & Waterlogging">⚠️ Inundated Road Block</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Severity Assessment</label>
                  <select
                    value={citizenSeverity}
                    onChange={(e) => setCitizenSeverity(e.target.value as any)}
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="low">Low Level 🟢</option>
                    <option value="medium">Medium Level 🟡</option>
                    <option value="high">High Emergency 🟠</option>
                    <option value="critical">Critical Threat 🔴</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Geographic GPS Coordinates</label>
                  <input
                    type="text"
                    required
                    value={citizenCoordinates}
                    onChange={(e) => setCitizenCoordinates(e.target.value)}
                    placeholder="e.g. 12.98° N, 80.20° E"
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Specific Location Landmark</label>
                <input
                  type="text"
                  required
                  value={citizenLocation}
                  onChange={(e) => setCitizenLocation(e.target.value)}
                  placeholder="e.g. Near Sector-4 Government School Gate"
                  className="w-full mt-1 bg-slate-50 border border-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 font-bold">What is happening helper description</label>
                <textarea
                  rows={3}
                  required
                  value={citizenDesc}
                  onChange={(e) => setCitizenDesc(e.target.value)}
                  placeholder="Provide precise descriptions such as stranded persons count, water levels, blocked pathways, power arcs..."
                  className="w-full mt-1 bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500 font-bold">Incident Evidence Photo</label>
                <div 
                  className={`mt-1 border-2 border-dashed rounded-xl p-4 text-center transition-all cursor-pointer ${
                    isDraggingPhoto ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 hover:border-emerald-400 bg-slate-50/50 hover:bg-slate-50/20'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {isUploadingPhoto ? (
                    <div className="py-4 space-y-2">
                      <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-[10px] text-slate-500 font-mono">Uploading image files to Cloudinary secure cloud...</p>
                    </div>
                  ) : citizenPhoto ? (
                    <div className="space-y-2">
                      <div className="relative inline-block rounded-xl overflow-hidden border border-slate-200 shadow-sm max-h-32">
                        <img src={citizenPhoto} alt="Evidence preview" className="object-cover max-h-32 rounded-xl" referrerPolicy="no-referrer" />
                        <button 
                          type="button" 
                          onClick={() => setCitizenPhoto('')}
                          className="absolute top-1.5 right-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow transition-colors"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      <p className="text-[10px] text-emerald-600 font-mono">✓ Image uploaded & stored on Cloudinary secure cloud</p>
                    </div>
                  ) : (
                    <label className="cursor-pointer space-y-1 block">
                      <div className="text-xs text-slate-600">
                        <strong className="text-emerald-600">Click to upload photo evidence</strong> or drag & drop here
                      </div>
                      <p className="text-[10px] text-slate-400">Supports PNG, JPG, GIF with automated downscaling</p>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handlePhotoUpload} 
                        className="hidden" 
                      />
                    </label>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Broadcast Incident Alert
              </button>
            </form>
          )}

        </div>

        {/* citizen volunteer registration form block (Signing Up as a Volunteer) */}
        {!isStaff && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-slate-900">
              <HeartHandshake className="w-5 h-5 text-indigo-505 text-indigo-500 animate-bounce" />
              <h2 className="text-sm font-bold uppercase tracking-tight">Active Duty Volunteers Registration</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Want to support first-line evacuations & shelter operations? Choose an organized event, pick your role, and register below.
            </p>
          </div>

          {activeDrives.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-220 rounded-2xl">
              <Activity className="w-10 h-10 text-slate-300 mx-auto stroke-1 mb-2" />
              <p className="text-xs text-slate-500 font-semibold">No active volunteer signup drives listed</p>
              <p className="text-[10px] text-slate-450 mt-1">
                The administrative unit has not raised requests. Check back soon.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              
              {/* List active drives with indicators */}
              <div className="bg-indigo-50/40 border border-indigo-100 rounded-xl p-3 space-y-2">
                <span className="text-[9px] font-mono font-bold text-indigo-600 block uppercase">Recruiting Event list</span>
                <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                  {activeDrives.map(drive => {
                    const isLimitReached = drive.volunteersSignedUp >= drive.volunteersRequired;
                    return (
                      <div 
                        key={drive.id}
                        onClick={() => handleIncidentSelectChange(drive.id)}
                        className={`p-2 rounded-lg text-xs font-semibold flex justify-between items-center cursor-pointer transition-all border ${
                          selectedIncidentForSignup === drive.id 
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' 
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate max-w-[180px]">🚨 #{drive.id.toUpperCase()} - {drive.type}</span>
                        <div className="flex items-center gap-1.5 font-sans">
                          <span className={`text-[9px] font-mono px-1.5 rounded ${
                            selectedIncidentForSignup === drive.id ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {drive.volunteersSignedUp} / {drive.volunteersRequired}
                          </span>
                          {isLimitReached && (
                            <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase tracking-tight shrink-0 ${
                              selectedIncidentForSignup === drive.id 
                                ? 'bg-red-900 border-red-800 text-red-200' 
                                : 'bg-red-50 border-red-200 text-red-600 animate-pulse'
                            }`}>
                              No need for more sign ups
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {signedUpSuccess && (
                <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 p-3 rounded-lg text-xs font-medium space-y-1 animate-fade-in mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 inline mr-1.5 shrink-0" />
                  <span>{signedUpSuccess}</span>
                </div>
              )}

              {/* Form trigger when an incident is selected */}
              <form onSubmit={handleVolunteerSignupSubmit} className="space-y-3.5">
                
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-550 text-slate-500">Pick Emergency Event</label>
                  <select
                    value={selectedIncidentForSignup}
                    onChange={(e) => handleIncidentSelectChange(e.target.value)}
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none cursor-pointer"
                  >
                    <option value="">-- Choose target drive --</option>
                    {activeDrives.map(drive => {
                      const isLimitReached = drive.volunteersSignedUp >= drive.volunteersRequired;
                      return (
                        <option key={drive.id} value={drive.id}>
                          {drive.type} (Incident #{drive.id}) {isLimitReached ? ' [No need for more sign ups]' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {selectedIncidentForSignup && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-fade-in">
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Full Name</label>
                      <input
                        type="text"
                        required
                        value={volunteerName}
                        onChange={(e) => setVolunteerName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Select Specific Role</label>
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-900 focus:outline-none cursor-pointer"
                      >
                        {incidents.find(i => i.id === selectedIncidentForSignup)?.requestedRoles?.map(role => (
                          <option key={role} value={role}>{role}</option>
                        )) || [
                          <option key="General Relief Helper" value="General Relief Helper">General Relief Helper</option>
                        ]}
                      </select>
                    </div>
                  </div>
                )}

                {selectedIncidentForSignup && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-fade-in">
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Mobile Phone Number</label>
                      <input
                        type="text"
                        required
                        value={volunteerPhone}
                        onChange={(e) => setVolunteerPhone(e.target.value)}
                        placeholder="e.g. +91 95400 33811"
                        className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Special Skills / Certifications</label>
                      <input
                        type="text"
                        value={volunteerSkills}
                        onChange={(e) => setVolunteerSkills(e.target.value)}
                        placeholder="e.g. First aid, swimmer, driver"
                        className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Instant Mock Enroll Tool to quick-fill credentials */}
                {selectedIncidentForSignup && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const randomUser = VOLUNTEER_NAMES_POOL[Math.floor(Math.random() * VOLUNTEER_NAMES_POOL.length)];
                        setVolunteerName(randomUser);
                        setVolunteerPhone(`+91 98314 ${Math.floor(10000 + Math.random() * 90000)}`);
                        setVolunteerSkills('First Aid rescue response certifications, active swimmer');
                        showToast(`✓ Pre-seeded simulated citizen: ${randomUser}!`);
                      }}
                      className="text-[10px] text-indigo-650 hover:text-indigo-805 bg-slate-100 hover:bg-slate-200/80 px-2 py-0.5 rounded transition-all cursor-pointer font-bold shrink-0 text-indigo-700"
                    >
                      🧪 Pre-fill Simulated Citizen Info
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!selectedIncidentForSignup || (() => {
                    const matched = incidents.find(i => i.id === selectedIncidentForSignup);
                    return matched ? matched.volunteersSignedUp >= matched.volunteersRequired : false;
                  })()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-350 disabled:hover:bg-slate-350 text-white font-semibold text-xs py-2 rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {selectedIncidentForSignup && (() => {
                    const matched = incidents.find(i => i.id === selectedIncidentForSignup);
                    return matched ? matched.volunteersSignedUp >= matched.volunteersRequired : false;
                  })() ? 'No need for more sign ups (Fully Staffed)' : 'Submit Active volunteer Signup'}
                </button>
              </form>
            </div>
          )}

        </div>
        )}

      </div>

    </div>
  );
}
