import React, { useState } from 'react';
import { 
  IncidentReport, 
  Persona 
} from '../types';
import { 
  AlertTriangle, 
  MapPin, 
  Users, 
  UserPlus, 
  Radio, 
  Plus, 
  Megaphone, 
  CheckCircle, 
  Compass, 
  CheckCircle2, 
  FileSpreadsheet,
  Handshake,
  Sparkles,
  ClipboardList,
  Flame,
  Droplet
} from 'lucide-react';
import { VOLUNTEER_NAMES_POOL } from '../data';

interface IncidentHubProps {
  incidents: IncidentReport[];
  persona: Persona;
  onAddIncident: (incident: Omit<IncidentReport, 'id' | 'timestamp' | 'volunteersSignedUp'>) => void;
  onUpdateVolunteerDrive: (
    incidentId: string, 
    required: number, 
    active: boolean, 
    message: string, 
    roles: string[]
  ) => void;
  onSimulateSpecificSignUp: (incidentId: string, volunteerName: string, role: string) => void;
  onApproveIncident?: (incidentId: string) => void;
}

export default function IncidentHub({
  incidents,
  persona,
  onAddIncident,
  onUpdateVolunteerDrive,
  onSimulateSpecificSignUp,
  onApproveIncident
}: IncidentHubProps) {
  
  // Local toggles
  const [showFilingForm, setShowFilingForm] = useState(false);
  const [selectedIncidentForDrive, setSelectedIncidentForDrive] = useState<IncidentReport | null>(null);

  // New incident states
  const [newType, setNewType] = useState('🌊 High Tide Flood Ingress');
  const [newSeverity, setNewSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [newLocation, setNewLocation] = useState('Suryamal Block 5 Shoreline');
  const [newCoordinates, setNewCoordinates] = useState('12.9802° N, 80.2015° E');
  const [newDesc, setNewDesc] = useState('Heavy cyclone rainfall backed by 3m tides caused backwater canals to overflow into residential slums.');

  // Edit drive form states
  const [driveQtyRequired, setDriveQtyRequired] = useState(10);
  const [driveMsg, setDriveMsg] = useState('');
  const [driveRolesStr, setDriveRolesStr] = useState('First Responders, Rowers, Food Handlers');

  // Interactive local notification toast
  const [logStatus, setLogStatus] = useState<string | null>(null);

  const triggerLogInfo = (msg: string) => {
    setLogStatus(msg);
    setTimeout(() => {
      setLogStatus(null);
    }, 4000);
  };

  // Submit new incident callback
  const handleFilingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.trim() || !newDesc.trim()) {
      triggerLogInfo('⚠️ Please enter a location and detailed description.');
      return;
    }

    onAddIncident({
      type: newType,
      severity: newSeverity,
      location: newLocation.trim(),
      coordinates: newCoordinates,
      description: newDesc.trim(),
      status: 'Submitted',
      volunteersRequired: 0,
      volunteerRequestActive: false,
      requestedRoles: [],
      recruitmentMessage: ''
    });

    triggerLogInfo(`✓ Successfully cataloged new hazard alert at ${newLocation}!`);
    setShowFilingForm(false);
  };

  // Submit volunteer drive customization callback
  const handleDriveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncidentForDrive) return;

    const rolesArr = driveRolesStr.split(',')
      .map(r => r.trim())
      .filter(r => r.length > 0);

    onUpdateVolunteerDrive(
      selectedIncidentForDrive.id,
      driveQtyRequired,
      true, // activate
      driveMsg,
      rolesArr
    );

    triggerLogInfo(`✓ Published live volunteer recruitment drive for specific incident code: ${selectedIncidentForDrive.id}!`);
    setSelectedIncidentForDrive(null);
  };

  // Simulate a volunteer signing up for a specific incident
  const handleMockEnrollment = (incident: IncidentReport) => {
    // Choose random name
    const randomName = VOLUNTEER_NAMES_POOL[Math.floor(Math.random() * VOLUNTEER_NAMES_POOL.length)];
    
    // Choose role
    const rolesList = incident.requestedRoles && incident.requestedRoles.length > 0 
      ? incident.requestedRoles 
      : ['General Relief Helper'];
    const randomRole = rolesList[Math.floor(Math.random() * rolesList.length)];

    onSimulateSpecificSignUp(incident.id, randomName, randomRole);
    triggerLogInfo(`🤝 Simulating sign-up: "${randomName}" applied as "${randomRole}"! Check the log below.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notice alerts */}
      {logStatus && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border-l-4 border-emerald-500 text-white p-4 rounded-xl shadow-2xl text-xs flex items-center gap-2 max-w-sm animate-fade-in font-sans">
          <span>{logStatus}</span>
        </div>
      )}

      {/* Main Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md">
            MESSAGING & MOBILIZATION ZONE
          </span>
          <h1 className="text-xl font-bold font-sans tracking-tight text-slate-950 mt-1.5">
            Active Calamities & Volunteer Drivers
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Authorize dispatch orders, setup instant mobilization drives for specific incidents, and see real-time volunteer participation counts immediately.
          </p>
        </div>
        <button
          onClick={() => {
            setShowFilingForm(!showFilingForm);
            setSelectedIncidentForDrive(null);
          }}
          className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
        >
          {showFilingForm ? 'Cancel Incident Filing' : 'Report Emergency Call'}
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Main interactive grid of incidents */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="text-xs font-bold text-slate-450 uppercase font-mono tracking-wider text-slate-500">
            Current War-Room Incidents ({incidents.length} total active)
          </div>

          <div className="grid grid-cols-1 gap-4">
            {incidents.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-300">
                <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto stroke-1" />
                <p className="text-xs text-slate-500 font-semibold mt-3">All clear! No current reported incidences</p>
                <p className="text-[10px] text-slate-400 mt-1">If disaster conditions emerge, use the "Report Emergency Call" button to file immediately.</p>
              </div>
            ) : (
              incidents.map((incident) => {
                const totalTarget = incident.volunteersRequired;
                const signedUp = incident.volunteersSignedUp;
                const ratioPercent = totalTarget > 0 ? Math.min(100, Math.round((signedUp / totalTarget) * 100)) : 0;
                
                return (
                  <div 
                    key={incident.id} 
                    className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-350 hover:shadow-lg hover:shadow-slate-100 transition-all space-y-4 relative overflow-hidden"
                  >
                    {/* Status corner tags showing Approval + Severity */}
                    <div className="absolute top-5 right-5 flex items-center gap-2">
                      {incident.approved === false ? (
                        <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border bg-red-50 text-red-600 border-red-200 animate-pulse">
                          ⚠️ Pending Approval
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border bg-emerald-50 text-emerald-600 border-emerald-200">
                          ✓ Approved
                        </span>
                      )}
                      
                      <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        incident.severity === 'critical'
                          ? 'bg-red-50 text-red-500 border-red-105'
                          : incident.severity === 'high'
                          ? 'bg-amber-50 text-amber-700 border-amber-150'
                          : 'bg-slate-50 text-slate-650 border-slate-250'
                      }`}>
                        {incident.severity.toUpperCase()}
                      </span>
                    </div>

                    {/* Incident Basic Metadata */}
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center font-bold text-lg shrink-0">
                        {incident.type.startsWith('🌊') || incident.type.includes('Flood') ? '🌊' : incident.type.includes('Fire') || incident.type.startsWith('⚡') ? '🔥' : '⚠️'}
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                          {incident.type}
                        </h3>
                        <p className="text-[11px] text-slate-550 text-slate-400 flex items-center gap-1 font-mono mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                          {incident.location} • {incident.coordinates}
                        </p>
                      </div>
                    </div>

                    {/* Pending review block with action buttons */}
                    {incident.approved === false && (
                      <div className="bg-amber-50/65 border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-mono font-bold text-amber-700 uppercase">COMMUNITY INTEL INBOX</span>
                          <p className="text-xs font-bold text-slate-800">Submitted by citizen responder</p>
                          <p className="text-[10.5px] text-slate-500">Approve this record to propagate it onto community dashboards.</p>
                        </div>
                        <button 
                          onClick={() => onApproveIncident && onApproveIncident(incident.id)}
                          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-3.5 rounded-xl shadow-md transition-all shrink-0 cursor-pointer active:scale-95 text-center"
                        >
                          ✓ Approve & Broadcast Alert
                        </button>
                      </div>
                    )}

                    {/* Render photograph uploader image if available */}
                    {incident.photoUrl && (
                      <div className="relative rounded-xl overflow-hidden max-h-48 border border-slate-200 bg-slate-50">
                        <img 
                          src={incident.photoUrl} 
                          alt={incident.type} 
                          className="w-full max-h-48 object-contain mx-auto" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {incident.description}
                    </p>

                    {/* Direct Admin Control: Configured Volunteer Drive Metrics */}
                    <div className="p-4 rounded-xl border border-slate-150 bg-slate-50/50 space-y-3">
                      
                      {/* Volunteer Header */}
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-emerald-650" />
                          Civic Volunteers Signup Metric
                        </span>
                        
                        <div className="text-right flex items-center gap-1.5 font-sans">
                          {totalTarget > 0 && signedUp >= totalTarget && (
                            <span className="bg-red-105 bg-red-100 text-red-705 border border-red-200 text-red-700 text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tight animate-pulse shrink-0">
                              No need for more sign ups
                            </span>
                          )}
                          <div>
                            <span className="font-mono font-bold text-slate-950">{signedUp} Registered</span>
                            {totalTarget > 0 && <span className="text-slate-500 font-mono"> / {totalTarget} requested</span>}
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar representation */}
                      {totalTarget > 0 ? (
                        <div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                              style={{ width: `${ratioPercent}%` }}
                            />
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-1.5">
                            <span>{ratioPercent}% of recruitment target achieved</span>
                            <span>{totalTarget - signedUp} remaining spaces</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-505 text-slate-450 leading-relaxed flex items-center gap-1">
                          <Megaphone className="w-3.5 h-3.5 shrink-0 text-slate-450" />
                          <span>No volunteer recruitment is currently logged active for this hazard report.</span>
                        </div>
                      )}

                      {/* If Active Volunteer Drive: Show Info & Roles */}
                      {incident.volunteerRequestActive && (
                        <div className="mt-3 pt-3 border-t border-dashed border-slate-200/80 space-y-2 text-[11px]">
                          <div>
                            <span className="text-[9px] font-mono font-bold uppercase text-indigo-600 tracking-wider">
                              RECRUITMENT CALL TO CITIZENS
                            </span>
                            <p className="text-slate-600 italic font-medium mt-0.5">
                              "{incident.recruitmentMessage}"
                            </p>
                          </div>
                          {incident.requestedRoles && incident.requestedRoles.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              <span className="text-[9px] font-mono font-bold text-slate-400 mr-1 mt-1 uppercase">Needed Roles:</span>
                              {incident.requestedRoles.map((role) => (
                                <span key={role} className="bg-indigo-50 border border-indigo-200 text-indigo-750 px-2 py-0.5 rounded text-[10px] font-bold">
                                  {role}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Logged Volunteer Signups List for a Specific Incident */}
                      {incident.signUpLog && incident.signUpLog.length > 0 && (
                        <div className="pt-3 border-t border-slate-200/60 font-sans">
                          <span className="text-[9.5px] font-bold font-mono text-slate-450 text-slate-400 uppercase tracking-wider block mb-2 leading-none">
                            📋 Registered Civic Volunteers Ledger ({incident.signUpLog.length}):
                          </span>
                          <div className="overflow-x-auto border border-slate-150 rounded-xl bg-slate-50/20 max-h-48 overflow-y-auto">
                            <table className="w-full text-left border-collapse text-[10.5px]">
                              <thead>
                                <tr className="bg-slate-100/80 text-slate-550 border-b border-slate-200 font-mono font-bold leading-none">
                                  <th className="p-2">Name</th>
                                  <th className="p-2">Role</th>
                                  <th className="p-2">Aadhaar (ID Code)</th>
                                  <th className="p-2">Phone Number</th>
                                  <th className="p-2 font-mono">Age</th>
                                  <th className="p-2 text-right font-mono">Time</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 font-sans">
                                {incident.signUpLog.map((log) => (
                                  <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                                    <td className="p-2 font-semibold text-slate-900">{log.volunteerName}</td>
                                    <td className="p-2 text-indigo-750 font-semibold">{log.role}</td>
                                    <td className="p-2 font-mono text-slate-600 tracking-wide">{log.aadhar || 'Pending Copy-Verified'}</td>
                                    <td className="p-2 font-mono text-slate-600">{log.phone || '98401 23055'}</td>
                                    <td className="p-2 font-mono text-slate-600">{log.age ? `${log.age} yrs` : '24 yrs'}</td>
                                    <td className="p-2 text-right font-mono text-slate-400 text-[10px]">{log.signedUpAt}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* CTAs / Action controls for Admin */}
                    <div className="flex justify-between items-center gap-2 pt-1">
                      <button
                        onClick={() => {
                          setSelectedIncidentForDrive(incident);
                          setDriveQtyRequired(incident.volunteersRequired || 15);
                          setDriveMsg(incident.recruitmentMessage || 'Evacuation shelter management help needed.');
                          setDriveRolesStr(incident.requestedRoles?.join(', ') || 'Paramedics, Food distribution helpers');
                          setShowFilingForm(false);
                        }}
                        className="flex items-center gap-1.5 text-slate-700 hover:text-slate-950 text-xs font-semibold bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-2 rounded-xl transition-all cursor-pointer"
                      >
                        <Megaphone className="w-3.5 h-3.5 text-slate-500" />
                        {incident.volunteerRequestActive ? 'Edit Volunteer Drive' : 'Request Volunteers'}
                      </button>

                      {/* Critical Action: Mock Sign Up for specific incident */}
                      <button
                        onClick={() => handleMockEnrollment(incident)}
                        disabled={incident.volunteerRequestActive === false || incident.volunteersSignedUp >= incident.volunteersRequired}
                        title={
                          incident.volunteersSignedUp >= incident.volunteersRequired
                            ? "No need for more sign ups"
                            : incident.volunteerRequestActive 
                            ? "Add a simulated volunteer sign-up directly" 
                            : "Activate volunteer request drive first"
                        }
                        className={`flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          incident.volunteersSignedUp >= incident.volunteersRequired
                            ? 'bg-rose-50 text-rose-600 border-rose-200 cursor-not-allowed opacity-80'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed text-emerald-700'
                        }`}
                      >
                        <UserPlus className="w-3.5 h-3.5 shrink-0" />
                        {incident.volunteersSignedUp >= incident.volunteersRequired 
                          ? 'No need for more sign ups'
                          : 'Simulate 1 Citizen Sign-Up'}
                      </button>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Form and Helper column */}
        <div className="space-y-6 lg:sticky lg:top-0 max-h-[calc(100vh-120px)] overflow-y-auto pr-1">
          
          {/* Form Action A: Send new hazard report */}
          {showFilingForm && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 animate-fade-in">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-800">
                <Radio className="w-4 h-4 text-red-500 animate-pulse" />
                <h3 className="text-sm font-bold">New Calamity Alert Dispatch</h3>
              </div>

              <form onSubmit={handleFilingSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Calamity Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="🌊 Coastal Sea Storm Flood">🌊 Coastal Flooding</option>
                    <option value="🔥 High Temperature Fire">🔥 Fire Hazard</option>
                    <option value="⛰️ Structural Road Landslide">⛰️ Landslide</option>
                    <option value="🌀 High Velocity Cyclone">🌀 Cyclone Damage</option>
                    <option value="⚠️ Other Structural Breach">⚠️ Other Collapse</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Severity</label>
                    <select
                      value={newSeverity}
                      onChange={(e) => setNewSeverity(e.target.value as any)}
                      className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
                    >
                      <option value="low">Low 🟢</option>
                      <option value="medium">Medium 🟡</option>
                      <option value="high">High 🟠</option>
                      <option value="critical">Critical 🔴</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Coordinates</label>
                    <input
                      type="text"
                      value={newCoordinates}
                      onChange={(e) => setNewCoordinates(e.target.value)}
                      placeholder="e.g. 13.04 N, 80.20 E"
                      className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Immediate Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Ward 14 West Canal"
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Situation description</label>
                  <textarea
                    rows={3}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Provide details about families affected or damage done..."
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold text-xs py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Broadcast Command Alert
                </button>
              </form>
            </div>
          )}

          {/* Form Action B: Set up or Edit Volunteer request */}
          {selectedIncidentForDrive && (
            <div className="bg-white border-2 border-indigo-600 rounded-2xl p-5 shadow-2xl animate-fade-in select-none">
              <div className="flex justify-between items-center pb-2 mb-3 border-b border-slate-100">
                <div className="flex items-center gap-1.5 text-slate-950">
                  <Megaphone className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-sm font-bold">Request Volunteers Setup</h3>
                </div>
                <button 
                  onClick={() => setSelectedIncidentForDrive(null)}
                  className="text-slate-450 hover:text-slate-700 text-xs font-bold"
                >
                  Close
                </button>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg mb-4">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-450">Target Calamity</span>
                <p className="text-xs font-bold text-slate-900 mt-1 truncate">{selectedIncidentForDrive.type}</p>
                <p className="text-[10px] text-slate-550 truncate">{selectedIncidentForDrive.location}</p>
              </div>

              <form onSubmit={handleDriveSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Volunteers Needed Count</label>
                  <input
                    type="number"
                    value={driveQtyRequired}
                    onChange={(e) => setDriveQtyRequired(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2 px-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Recruitment message call</label>
                  <textarea
                    rows={4}
                    value={driveMsg}
                    onChange={(e) => setDriveMsg(e.target.value)}
                    placeholder="e.g. Urgent need for physical helpers to pack and stack first-aid packages."
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans text-slate-900 min-h-[100px]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Requested Roles (comma separated)</label>
                  <textarea
                    rows={4}
                    value={driveRolesStr}
                    onChange={(e) => setDriveRolesStr(e.target.value)}
                    placeholder="e.g. Medical Responder, Heavy Lifters, Boat Handler"
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans text-slate-900 min-h-[100px]"
                  />
                  <span className="text-[9px] text-slate-450 text-slate-400 mt-1 block">Preserves unique roles the volunteer can choose from.</span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 rounded-xl transition-all font-sans cursor-pointer"
                >
                  Activate Vol-Request Drive
                </button>
              </form>
            </div>
          )}

          {/* Guidelines on Admin Control Room */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4 select-none">
            <div>
              <h4 className="text-xs font-bold text-slate-800">Volunteer Management Policy</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                As a secure <strong>Super Administrator</strong>, you possess the operational authority to initiate calls-to-action on behalf of local regional groups.
              </p>
            </div>

            <div className="space-y-2 text-[10.5px] text-slate-600">
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Any citizen who logs into the portals can browse and sign up for activated drives on the spot.</span>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Simulated clicks immediately mock real citizen signups by enrolling standard users and augmenting telemetry logs.</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
