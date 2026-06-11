import React, { useState } from 'react';
import { Persona, UserSession } from '../types';
import { supabaseAuth } from '../services/apiService';
import { 
  ShieldAlert, 
  UserSquare2, 
  Fingerprint, 
  Building2, 
  KeyRound, 
  Lock, 
  Eye, 
  EyeOff, 
  Phone, 
  Smartphone, 
  Compass, 
  Radio, 
  MessageSquare, 
  HelpCircle,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (session: UserSession) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  // Tabs: 'citizen' or 'staff'
  const [activeTab, setActiveTab] = useState<'citizen' | 'staff'>('citizen');
  
  // Password visible state
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields - Citizen
  const [aadhaar, setAadhaar] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [correctOtp, setCorrectOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  // Form Fields - Staff
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');

  // UI status logs
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Aadhaar formatter: automatically insert spaces every 4 digits (e.g. 5624 3822 9911)
  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); // strip non-digits
    if (value.length > 12) value = value.slice(0, 12);
    
    // Group space
    const matches = value.match(/\d{1,4}/g);
    const joined = matches ? matches.join(' ') : value;
    setAadhaar(joined);
    setErrorStatus(null);
  };

  // Phone number clamp (10 digits)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(value);
    setErrorStatus(null);
  };

  // Generate Simulated OTP
  const triggerOtpRequest = () => {
    const rawAadhaar = aadhaar.replace(/\s/g, '');
    if (rawAadhaar.length !== 12) {
      setErrorStatus('⚠️ Validation Error: Aadhaar card must contain exactly 12 numeric digits.');
      return;
    }
    if (phoneNumber.length !== 10) {
      setErrorStatus('⚠️ Validation Error: Phone number must contain exactly 10 digits.');
      return;
    }

    setOtpLoading(true);
    setErrorStatus(null);

    // Simulate link validation latency
    setTimeout(() => {
      // Check simulated links
      const lastFourPhone = phoneNumber.slice(-4);
      const randomOtp = Math.floor(1000 + Math.random() * 9000).toString();
      
      setCorrectOtp(randomOtp);
      setOtpSent(true);
      setOtpLoading(false);
      
      setSuccessMessage(`✓ SECURE KEY SENT: A simulated OTP verification code [${randomOtp}] has been transmitted to +91 ***** **${lastFourPhone}.`);
    }, 1200);
  };

  // Submit Citizen Authentication
  const handleCitizenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);

    try {
      setOtpLoading(true);
      const session = await supabaseAuth.signInCitizen(aadhaar, phoneNumber, otpValue, correctOtp || '');
      setSuccessMessage('✓ Validation Confirmed. Opening Standard Telemetry Desk...');
      setTimeout(() => {
        onLoginSuccess(session);
      }, 800);
    } catch (err: any) {
      setErrorStatus(`❌ Security error: ${err.message || 'Verification failed.'}`);
    } finally {
      setOtpLoading(false);
    }
  };

  // Submit Staff Authentication
  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);

    if (!employeeId.trim()) {
      setErrorStatus('⚠️ Field Validation: Employee ID is required.');
      return;
    }
    if (password.length < 4) {
      setErrorStatus('⚠️ Field Validation: Password must contain at least 4 characters.');
      return;
    }

    try {
      const session = await supabaseAuth.signIn(employeeId, password);
      setSuccessMessage(`✓ Authorized Personnel. Greeting ${session.name}...`);
      setTimeout(() => {
        onLoginSuccess(session);
      }, 800);
    } catch (err: any) {
      setErrorStatus(`❌ Authentication error: ${err.message || 'Invalid credentials.'}`);
    }
  };

  // Quick Predefined Login seeds for testing
  const handleQuickSeedLogin = (type: 'super' | 'coord' | 'citizen') => {
    setErrorStatus(null);
    if (type === 'super') {
      setEmployeeId('GOV-ADMIN-3101');
      setPassword('password123');
      setActiveTab('staff');
    } else if (type === 'coord') {
      setEmployeeId('GOV-ZONE-4204');
      setPassword('camps42');
      setActiveTab('staff');
    } else {
      setAadhaar('5821 9542 3012');
      setPhoneNumber('9840231804');
      setActiveTab('citizen');
      setOtpSent(false);
      setOtpValue('');
    }
    setSuccessMessage(`Pre-filled simulated credentials for immediate client testing.`);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans p-4 relative overflow-hidden text-slate-100">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -top-10 -right-10 w-48 h-48 border border-white/5 rounded-full pointer-events-none" />

      {/* Header bar metadata (Anti-AI-Slop Clean Branding) */}
      <header className="mb-6 text-center select-none space-y-1 relative z-10">
        <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-full px-4 py-1.5 text-xs text-emerald-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          GOVERNMENT OF INDIA • DISASTER RESPONSE INGRESS
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-1.5">
          DMS National Gateway
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          Secure central portal for public safety dispatch, camps indexing & zonal deployment.
        </p>
      </header>

      {/* Main Login Card Layout */}
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-slate-900 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl relative z-10">
        
        {/* Left Interactive Form Side (7 Columns) */}
        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between space-y-6">
          
          {/* Tabs for Ingress modes */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800/60">
            <button
              onClick={() => {
                setActiveTab('citizen');
                setErrorStatus(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'citizen'
                  ? 'bg-slate-900 text-white shadow-sm border border-slate-800 text-emerald-400'
                  : 'text-slate-500 hover:text-slate-350 hover:bg-slate-900/30'
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              Citizen & Volunteer Verification
            </button>
            <button
              onClick={() => {
                setActiveTab('staff');
                setErrorStatus(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'staff'
                  ? 'bg-slate-900 text-white shadow-sm border border-slate-800 text-blue-400'
                  : 'text-slate-500 hover:text-slate-350 hover:bg-slate-900/30'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Govt Command Staff
            </button>
          </div>

          {/* Verification Status Alerts */}
          {errorStatus && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-xs flex items-start gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
              <span>{errorStatus}</span>
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs flex items-start gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{successMessage}</span>
            </div>
          )}

          {/* Citizen & Volunteer Portal Verification Tab */}
          {activeTab === 'citizen' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold tracking-tight text-white uppercase flex items-center gap-1.5 text-emerald-400">
                  <Fingerprint className="w-4 h-4" />
                  National Aadhaar authentication
                </h2>
                <p className="text-xs text-slate-500">
                  Verify using your Unique Identification Authority of India (UIDAI) register credentials.
                </p>
              </div>

              {!otpSent ? (
                // Step 1: Aadhaar & Phone Linked
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
                      12-Digit Aadhaar UID Number
                    </label>
                    <div className="mt-1.5 relative">
                      <Fingerprint className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={aadhaar}
                        onChange={handleAadhaarChange}
                        placeholder="0000 0000 0000"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-slate-700 focus:ring-1 focus:ring-emerald-500 placeholder-slate-600 font-mono tracking-widest text-center"
                      />
                    </div>
                    <span className="text-[10px] text-slate-600 block mt-1.5">
                      Enter the 12 digits printed on your official UIDAI card. Zero character logs.
                    </span>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
                      Aadhaar Linked Mobile Phone Number
                    </label>
                    <div className="mt-1.5 relative">
                      <Smartphone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <span className="absolute left-9 top-2.5 text-xs text-slate-400 font-bold font-mono">+91</span>
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={handlePhoneChange}
                        placeholder="98765 00000"
                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl pl-16 pr-3 py-2.5 text-xs font-bold focus:outline-none focus:border-slate-700 font-mono tracking-wider focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                    <span className="text-[10px] text-slate-600 block mt-1.5">
                      Ensure this matches the phone registered to receive secure governmental OTP signals.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={triggerOtpRequest}
                    disabled={otpLoading || aadhaar.replace(/\s/g, '').length !== 12 || phoneNumber.length !== 10}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 mt-2"
                  >
                    {otpLoading ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Validating Aadhaar Link...
                      </>
                    ) : (
                      <>
                        Request Secure Mobile OTP Signal
                        <MessageSquare className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              ) : (
                // Step 2: One-Time Password Input
                <form onSubmit={handleCitizenSubmit} className="space-y-4 animate-fade-in">
                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl space-y-1 text-center">
                    <span className="text-[10px] text-teal-400 font-mono font-bold uppercase tracking-wider">Aadhaar Handshake Handled</span>
                    <p className="text-xs text-slate-400">
                      An OTP has been dispatched. Enter the 4-digit code to log inside your portal.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400 text-center">
                      Verification One-Time Code
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      value={otpValue}
                      onChange={(e) => {
                        setOtpValue(e.target.value.replace(/\D/g, ''));
                        setErrorStatus(null);
                      }}
                      placeholder="• • • •"
                      className="w-32 mx-auto mt-2 block tracking-widest text-center text-xl font-bold font-mono bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl py-2 focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpValue('');
                        setErrorStatus(null);
                      }}
                      className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-semibold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
                    >
                      Change Credentials
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Authenticate Aadhaar
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Government Personnel Authentication Tab */}
          {activeTab === 'staff' && (
            <form onSubmit={handleStaffSubmit} className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold tracking-tight text-white uppercase flex items-center gap-1.5 text-blue-400">
                  <KeyRound className="w-4 h-4" />
                  Government Personnel Operations Command Ingress
                </h2>
                <p className="text-xs text-slate-500">
                  Secure sign-in for National Disaster Response Forces & Zonal disaster officers.
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
                    Staff Employee ID (DMS Badge ID)
                  </label>
                  <div className="mt-1.5 relative">
                    <UserSquare2 className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={employeeId}
                      onChange={(e) => {
                        setEmployeeId(e.target.value);
                        setErrorStatus(null);
                      }}
                      placeholder="e.g. GOV-ADMIN-3101"
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-slate-700 focus:ring-1 focus:ring-blue-500 placeholder-slate-700 font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
                    Personnel Access Password
                  </label>
                  <div className="mt-1.5 relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorStatus(null);
                      }}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl pl-9 pr-12 py-2.5 text-xs focus:outline-none focus:border-slate-700 focus:ring-1 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-dashed border-slate-800/80">
                  🛡️ <strong>Encrypted Handshake:</strong> Your authorization keys are protected using secure SHA-256 local tokens. Access logs are archived for national safety record auditing.
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer mt-2"
                >
                  Verify Personnel ID & Deploy
                </button>
              </div>
            </form>
          )}

          {/* Clock Info Footer inside frame */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>DMS GATEWAY SESSION V4.8</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-600" /> UTC: 2026-05-22 12:25:02
            </span>
          </div>

        </div>

        {/* Right Help and Seed Account Selection Sidepanel (5 Columns) */}
        <div className="lg:col-span-12 xl:col-span-5 bg-slate-950/80 border-t lg:border-t-0 lg:border-l border-slate-800/85 p-6 md:p-8 flex flex-col justify-between space-y-6">
          
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-slate-400">
                Interactive Admin Sandbox Seeds
              </h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Click any profile card below to instantly populate corresponding credentials. Tested to emulate multi-role workflows.
              </p>
            </div>

            <div className="space-y-2.5">
              
              {/* Profile Seed 1: Admin */}
              <div 
                onClick={() => handleQuickSeedLogin('super')}
                className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/40 rounded-xl cursor-pointer transition-all space-y-1 group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white group-hover:text-blue-400">Super Administrator</span>
                  <span className="text-[9px] font-mono bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded uppercase font-bold">Gov Staff</span>
                </div>
                <p className="text-[10.5px] text-slate-500 line-clamp-1 leading-none">ID: GOV-ADMIN-3101 | Role: Full authority control room</p>
                <span className="text-[9px] font-mono text-emerald-400/80 block select-none">⚡ Tap to pre-fill</span>
              </div>

              {/* Profile Seed 3: Citizen */}
              <div 
                onClick={() => handleQuickSeedLogin('citizen')}
                className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 rounded-xl cursor-pointer transition-all space-y-1 group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white group-hover:text-emerald-400">Citizen Volunteer</span>
                  <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-bold">Public</span>
                </div>
                <p className="text-[10.5px] text-slate-500 line-clamp-1 leading-none">Aadhaar: 5821 9542 3012 | Phone: 98402 31804</p>
                <span className="text-[9px] font-mono text-emerald-400/80 block select-none">⚡ Tap to pre-fill</span>
              </div>

            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
            <span className="text-[10px] font-bold font-mono text-slate-400 block uppercase">Official Inundation Guard Help</span>
            <p className="text-[10.5px] text-slate-500 leading-relaxed">
              If citizen’s linked telephone isn't functional, please report to the nearest local Block Division Center for manual paper-trail enrollment. Or contact the <strong>24/7 Central Helpline: 112</strong>.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
