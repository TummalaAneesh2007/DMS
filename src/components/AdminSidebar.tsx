import React from 'react';
import { 
  AppActiveTab, 
  Persona,
  UserSession 
} from '../types';
import { 
  LayoutDashboard, 
  PackageOpen, 
  ShieldAlert, 
  FolderLock, 
  MapPin, 
  Radio, 
  UsersRound, 
  Sparkles,
  RefreshCw,
  HeartHandshake,
  LogOut,
  User,
  Fingerprint,
  Building2,
  Search
} from 'lucide-react';

interface SidebarProps {
  activeTab: AppActiveTab;
  setActiveTab: (tab: AppActiveTab) => void;
  persona: Persona;
  setPersona: (persona: Persona) => void;
  onResetData: () => void;
  systemLastUpdateTime: string;
  userSession: UserSession | null;
  onLogout: () => void;
}

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  persona,
  setPersona,
  onResetData,
  systemLastUpdateTime,
  userSession,
  onLogout
}: SidebarProps) {
  
  const isCitizen = userSession?.persona === 'Volunteer Responder';
  
  // Custom navigation menu mapping
  const menuItems = [
    { 
      id: AppActiveTab.OVERVIEW, 
      label: 'Control Room Overview', 
      icon: LayoutDashboard,
      description: isCitizen ? 'Live incidents & contacts' : 'System health & main KPIs'
    },
    { 
      id: AppActiveTab.CITIZEN_PORTAL, 
      label: 'Citizen & Volunteer Portal', 
      icon: HeartHandshake,
      description: 'User report SOS & signup' 
    },
    { 
      id: AppActiveTab.MISSING_REGISTRY, 
      label: 'Trace & Lost Directory', 
      icon: Search,
      description: 'Find missing citizens & assets' 
    },
    { 
      id: AppActiveTab.PRECAUTIONS, 
      label: 'Essential Precautions', 
      icon: Sparkles,
      description: 'Severe disaster survival guides' 
    },
    { 
      id: AppActiveTab.INCIDENTS, 
      label: 'Incidents & Mobilization', 
      icon: ShieldAlert,
      description: 'Calamities & Volunteer drives' 
    },
    { 
      id: AppActiveTab.INVENTORY, 
      label: 'Emergency Inventory', 
      icon: PackageOpen,
      description: 'Track medical & food stockpiles' 
    },
    { 
      id: AppActiveTab.CAMPS, 
      label: 'Relief Shelters', 
      icon: MapPin,
      description: 'Camp occupancies & contacts' 
    },
    { 
      id: AppActiveTab.AUTHORIZATIONS, 
      label: 'Authorization Requests', 
      icon: FolderLock,
      description: 'Review and approve reports' 
    }
  ].filter(item => {
    if (isCitizen) {
      if (
        item.id === AppActiveTab.INVENTORY || 
        item.id === AppActiveTab.INCIDENTS || 
        item.id === AppActiveTab.AUTHORIZATIONS
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <aside className="w-68 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col shrink-0 select-none sticky top-0 h-screen overflow-y-auto">
      
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="bg-emerald-500/10 border border-emerald-505/20 text-emerald-400 p-2 rounded-lg relative">
            <Radio className="w-5 h-5 animate-pulse" />
            <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
          </div>
          <div>
            <h1 className="text-sm font-sans font-extrabold tracking-tight text-white leading-none">
              DMS-NDEA
            </h1>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider mt-0.5 uppercase">
              Operations Website
            </p>
          </div>
        </div>
      </div>

      {/* Main Actions Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <div className="text-[10px] uppercase font-bold text-slate-500 px-3 pb-2 font-mono tracking-wider">
          Operations Hub
        </div>
        
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition-all group ${
                isActive 
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10 font-medium' 
                  : 'hover:bg-slate-800 hover:text-white text-slate-400'
              }`}
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-none">{item.label}</p>
                <p className={`text-[9px] mt-0.5 truncate leading-none ${isActive ? 'text-emerald-100' : 'text-slate-600'}`}>
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </nav>

      {/* System Status Metrics Card */}
      <div className="px-4 py-4 mx-3 mb-2 bg-slate-950/60 rounded-xl border border-slate-800/80">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">
            Tele-Link Sec-Guard
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800/50">
          <div>
            <span className="block text-[8px] text-slate-600 font-mono">ENCRYPTION</span>
            <span className="text-[9px] font-mono text-emerald-400 font-bold">AES-256</span>
          </div>
          <div>
            <span className="block text-[8px] text-slate-600 font-mono">LATENCY</span>
            <span className="text-[9px] font-mono text-emerald-400 font-bold">4.2 ms</span>
          </div>
        </div>
        <div className="mt-2 flex justify-between items-center text-[8px] text-slate-500">
          <span>Synced: {systemLastUpdateTime}</span>
          <button 
            onClick={onResetData} 
            title="Reset simulated data"
            className="text-slate-400 hover:text-white flex items-center gap-0.5 bg-slate-800 px-1 py-0.5 rounded cursor-pointer transition-colors"
          >
            <RefreshCw className="w-2.5 h-2.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Identity Security & Active User Settings */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/70 space-y-3.5 mt-auto">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest">
              Security Target
            </span>
            <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold font-mono uppercase tracking-wider ${
              userSession?.persona === 'Volunteer Responder' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
            }`}>
              {userSession?.persona === 'Volunteer Responder' ? 'Public' : 'Secure Ingress'}
            </span>
          </div>

          {/* Persona selector: Render appropriate role badge strictly based on session */}
          {userSession?.persona !== 'Volunteer Responder' ? (
            <div className="bg-blue-950/30 border border-blue-900/40 rounded-xl px-3 py-2 text-xs text-blue-400 font-mono font-bold flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Operations Command Center</span>
            </div>
          ) : (
            <div className="bg-emerald-950/30 border border-emerald-900/40 rounded-xl px-3 py-2 text-xs text-emerald-400 font-mono font-bold flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Citizen Responder Registry</span>
            </div>
          )}
        </div>

        {/* User Card */}
        <div className="bg-slate-900/80 border border-slate-1000/70 border-slate-800 p-3 rounded-2xl space-y-3 shadow-md">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-inner ${
              userSession?.persona === 'Volunteer Responder'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
            }`}>
              {userSession?.persona === 'Volunteer Responder' ? (
                <Fingerprint className="w-5 h-5" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-slate-100 truncate tracking-tight">
                {userSession?.name || 'Authorized User'}
              </p>
              
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[8px] font-mono font-bold text-slate-500 tracking-wider">ID:</span>
                <span className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded leading-none ${
                  userSession?.persona === 'Volunteer Responder'
                    ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/40'
                    : 'bg-blue-950/50 text-blue-400 border border-blue-900/40'
                }`}>
                  {userSession?.id || 'SEC-00'}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/50 pt-2">
            <span className="block text-[8px] font-mono font-bold text-slate-600 uppercase tracking-wider leading-none">
              DEPARTMENT / AGENCY
            </span>
            <span className="block text-[10px] text-slate-400 font-semibold mt-1 leading-normal break-words whitespace-normal">
              {userSession?.department || 'Civilian Safety Patrol'}
            </span>
          </div>

          {/* Logout Action Button */}
          <button
            onClick={onLogout}
            className="w-full bg-red-950/40 hover:bg-red-900/30 border border-red-900/50 hover:border-red-500/40 text-red-400 font-mono font-bold text-[10px] tracking-wider uppercase py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span>Terminate Ingress</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
