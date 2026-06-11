import React, { useState, useEffect } from 'react';
import { 
  AppActiveTab, 
  Persona, 
  UserSession, 
  InventoryItem, 
  IncidentReport, 
  ReliefCamp, 
  EmergencyAlert,
  MissingPersonReport,
  LostAndFoundReport,
  DisastrousPrecaution
} from './types';
import { 
  INITIAL_CAMPS, 
  INITIAL_INVENTORY, 
  INITIAL_INCIDENTS, 
  INITIAL_ALERTS,
  VOLUNTEER_NAMES_POOL,
  INITIAL_MISSING_PEOPLE,
  INITIAL_LOST_FOUND_ITEMS
} from './data';
import AdminSidebar from './components/AdminSidebar';
import OverviewPage from './pages/OverviewPage';
import InventoryManagement from './pages/InventoryManagement';
import IncidentHub from './pages/IncidentHub';
import CampDirectory from './pages/CampDirectory';
import CitizenPortal from './pages/CitizenPortal';
import LoginScreen from './pages/LoginScreen';
import PeopleRegistry from './pages/PeopleRegistry';
import Authorization from './pages/Authorization';
import Precautions from './pages/Precautions';
import { isSupabaseConfigured } from './lib/supabaseClient';
import { 
  emergencyAlertsService, 
  reliefCampsService, 
  inventoryService, 
  incidentsService, 
  missingPersonService, 
  lostAndFoundService, 
  precautionsService 
} from './services/apiService';
import { 
  Radio, 
  Clock, 
  User, 
  Sparkles, 
  Database, 
  Play, 
  CheckCircle2, 
  Megaphone,
  BellRing,
  ExternalLink,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export default function App() {
  
  // App login/logout user session state
  const [session, setSession] = useState<UserSession | null>(null);
  
  // App tab navigation
  const [activeTab, setActiveTab] = useState<AppActiveTab>(AppActiveTab.OVERVIEW);
  
  // Identity simulation state
  const [persona, setPersona] = useState<Persona>('Super Administrator');
  
  // Core Database Collections represented in Reactive State
  const [incidents, setIncidents] = useState<IncidentReport[]>(INITIAL_INCIDENTS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [camps, setCamps] = useState<ReliefCamp[]>(INITIAL_CAMPS);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(INITIAL_ALERTS);
  const [missingPeople, setMissingPeople] = useState<MissingPersonReport[]>(INITIAL_MISSING_PEOPLE);
  const [lostFoundItems, setLostFoundItems] = useState<LostAndFoundReport[]>(INITIAL_LOST_FOUND_ITEMS);
  const [dispatchHistory, setDispatchHistory] = useState<{
    id: string;
    itemName: string;
    quantity: number;
    unit: string;
    fromCamp: string;
    toCampName: string;
    timestamp: string;
  }[]>([
    { id: 'dh-1', itemName: 'Trauma & Wound First Aid Kits', quantity: 150, unit: 'Boxes', fromCamp: 'General Reserve Storage', toCampName: 'Government Model College Relief Center', timestamp: '30 mins ago' },
    { id: 'dh-2', itemName: 'High-Calorie Nutrient Food Bars', quantity: 2000, unit: 'Servings', fromCamp: 'General Reserve Storage', toCampName: 'St. Jude Academic Shelter Ground', timestamp: '1 hour ago' },
    { id: 'dh-3', itemName: 'Purified Water Jerrycans - 20L', quantity: 100, unit: 'Cans', fromCamp: 'General Reserve Storage', toCampName: 'Red Cross Stadium Camp Alpha', timestamp: '2 hours ago' }
  ]);

  const [precautions, setPrecautions] = useState<DisastrousPrecaution[]>([
    {
      id: 'pre-col-1',
      disasterType: 'Cyclone',
      title: 'Severe Cyclone Safety Preparedness Checklist',
      precautions: [
        'Secure or store loose roof tiles, equipment, and patio furnishings indoors.',
        'Fully charge phone cells, medical trackers, and portable energy banks.',
        'Keep sterile water bottles and ready-to-eat rations ready for 72 hours.',
        'Remain absolutely indoors under reinforced structures until MET declares calm.'
      ],
      postedBy: 'Chennai MET Division Warning Council',
      postedAt: '4 hours ago',
      active: true
    },
    {
      id: 'pre-col-2',
      disasterType: 'Flood',
      title: 'Active Coastal Flooding Mitigation Directive',
      precautions: [
        'Disconnect all primary electrical fuses and grid breakers instantly.',
        'Avoid traversing moving watercourses - 6 inches can sweep travelers away.',
        'Check that the elderly are transported to higher room elevation bays.',
        'Fasten a physical emergency first-aid bag and alert sirens on your person.'
      ],
      postedBy: 'State Relief Operations Directorate',
      postedAt: '6 hours ago',
      active: true
    },
    {
      id: 'pre-col-3',
      disasterType: 'Landslide',
      title: 'Soil Slopes & Landslide Mud-slide Protection Advice',
      precautions: [
        'Keep a close watch on soil movement or loud crackling boulder sounds.',
        'Quickly step lateral to slide directories rather than running down slope.',
        'Place government identification papers (such as Aadhaar) in sealed dry bags.',
        'Report any local road blocks or trapped citizens to the NDEA patrols.'
      ],
      postedBy: 'Himalayan NDEA Landslide Task Force',
      postedAt: '12 hours ago',
      active: true
    }
  ]);

  // Global live recent activity logs across all mobilization campaigns
  const [recentLogs, setRecentLogs] = useState<{
    id: string;
    volunteerName: string;
    incidentType: string;
    role: string;
    signedUpAt: string;
  }[]>([
    { id: 'log-seed-1', volunteerName: 'Siddharth Nair', incidentType: 'Coastal Inundation', role: 'Boat Navigators', signedUpAt: '12 mins ago' },
    { id: 'log-seed-2', volunteerName: 'Dr. Priya Murthy', incidentType: 'Coastal Inundation', role: 'Paramedics', signedUpAt: '8 mins ago' },
    { id: 'log-seed-3', volunteerName: 'Vikram Seth', incidentType: 'Coastal Inundation', role: 'Heavy Load Evacuation Support', signedUpAt: '4 mins ago' },
    { id: 'log-seed-4', volunteerName: 'Amith Roy', incidentType: 'Substation Collapse', role: 'Sandbag Wall Crews', signedUpAt: '34 mins ago' },
    { id: 'log-seed-5', volunteerName: 'Kiran Patel', incidentType: 'Substation Collapse', role: 'Electrical Technicians', signedUpAt: '20 mins ago' }
  ]);

  // System audit counters
  const [lastUpdateTime, setLastUpdateTime] = useState('12:05:06');

  // Supabase synchronization states
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [loadingDb, setLoadingDb] = useState(false);

  useEffect(() => {
    const initDb = async () => {
      if (!isSupabaseConfigured()) {
        console.log('Using simulated offline-sandbox database fallback.');
        return;
      }
      
      setLoadingDb(true);
      try {
        // Fetch alerts
        const alertsList = await emergencyAlertsService.getAll();
        if (alertsList.length > 0) setAlerts(alertsList);

        // Fetch camps
        const campsList = await reliefCampsService.getAll();
        if (campsList.length > 0) setCamps(campsList);

        // Fetch inventory
        const inventoryList = await inventoryService.getAll();
        if (inventoryList.length > 0) setInventory(inventoryList);

        // Fetch incidents
        const incidentsList = await incidentsService.getAll();
        if (incidentsList.length > 0) setIncidents(incidentsList);

        // Fetch missing reports
        const missingList = await missingPersonService.getAll();
        if (missingList.length > 0) setMissingPeople(missingList);

        // Fetch lost and found items
        const lostList = await lostAndFoundService.getAll();
        if (lostList.length > 0) setLostFoundItems(lostList);

        // Fetch precautions
        const precautionsList = await precautionsService.getAll();
        if (precautionsList.length > 0) setPrecautions(precautionsList);

        setSupabaseConnected(true);
      } catch (err) {
        console.info('Auto-resolved to offline sandbox. Optional Supabase connectivity has a localized fallback:', (err as any)?.message || err);
      } finally {
        setLoadingDb(false);
      }
    };

    initDb();
  }, [session]);

  // Trigger clock state sync
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setLastUpdateTime(now.toLocaleTimeString());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  // Synchronize active tab with persona mode when toggled
  useEffect(() => {
    if (persona === 'Volunteer Responder') {
      setActiveTab(AppActiveTab.CITIZEN_PORTAL);
    } else if (activeTab === AppActiveTab.CITIZEN_PORTAL) {
      setActiveTab(AppActiveTab.OVERVIEW);
    }
  }, [persona]);

  // Auth Session Handlers
  const handleLoginSuccess = (newSession: UserSession) => {
    setSession(newSession);
    setPersona(newSession.persona);
  };

  const handleLogout = () => {
    setSession(null);
  };

  // Logical Handler 1: Add raw item to inventory database
  const handleAddInventoryItem = async (newItem: Omit<InventoryItem, 'id' | 'status'>) => {
    const freshId = `inv-${Date.now().toString().slice(-3)}`;
    const statusValue: InventoryItem['status'] = 
      newItem.quantity <= newItem.criticalLimit ? 'Critical' : 
      newItem.quantity <= newItem.criticalLimit * 1.5 ? 'Low Stock' : 'In Stock';

    const hydrated: InventoryItem = {
      ...newItem,
      id: freshId,
      status: statusValue
    };

    setInventory((prev) => [hydrated, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        await inventoryService.create(hydrated);
      } catch (err) {
        console.error('Failed to sync item to Supabase:', err);
      }
    }
  };

  // Logical Handler 1B: Directly increase/decrease/update raw item quantity in existing stockpiles
  const handleUpdateInventoryQuantity = async (itemId: string, deltaQuantity: number) => {
    setInventory((prev) => 
      prev.map((item) => {
        if (item.id === itemId) {
          const nextQty = Math.max(0, item.quantity + deltaQuantity);
          const computedStatus: InventoryItem['status'] = 
            nextQty <= item.criticalLimit ? 'Critical' : 
            nextQty <= item.criticalLimit * 1.5 ? 'Low Stock' : 'In Stock';
          return {
            ...item,
            quantity: nextQty,
            status: computedStatus,
            lastUpdated: 'Just now'
          };
        }
        return item;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await inventoryService.updateQuantity(itemId, deltaQuantity);
      } catch (err) {
        console.error('Failed to adjust inventory level in Supabase:', err);
      }
    }
  };

  // Logical Handler 2: Dispatch physical item from general warehouse stockpiles to a specific relief camp center
  const handleDispatchStockToCamp = (itemId: string, quantityToDispatch: number, targetCampId: string) => {
    const sourceItem = inventory.find(i => i.id === itemId);
    const targetCamp = camps.find(c => c.id === targetCampId);
    if (!sourceItem || !targetCamp) return;

    // Update inventory
    setInventory((prev) => {
      // Step A: Subtract the quantity from the source item
      const afterSubtraction = prev.map((item) => {
        if (item.id === itemId) {
          const subtractedQty = Math.max(0, item.quantity - quantityToDispatch);
          const computedStatus: InventoryItem['status'] = 
            subtractedQty <= item.criticalLimit ? 'Critical' : 
            subtractedQty <= item.criticalLimit * 1.5 ? 'Low Stock' : 'In Stock';

          return {
            ...item,
            quantity: subtractedQty,
            status: computedStatus,
            lastUpdated: 'Just now'
          };
        }
        return item;
      });

      // Step B: Check if an item with exact same name is already allocated at the target camp
      const existingAtTarget = afterSubtraction.find(
        (item) => item.name === sourceItem.name && item.allocatedCamp === targetCamp.name
      );

      if (existingAtTarget) {
        return afterSubtraction.map((item) => {
          if (item.id === existingAtTarget.id) {
            const addedQty = item.quantity + quantityToDispatch;
            const computedStatus: InventoryItem['status'] = 
              addedQty <= item.criticalLimit ? 'Critical' : 
              addedQty <= item.criticalLimit * 1.5 ? 'Low Stock' : 'In Stock';
            return {
              ...item,
              quantity: addedQty,
              status: computedStatus,
              lastUpdated: 'Just now'
            };
          }
          return item;
        });
      } else {
        // Create new inventory item allocated specifically to the target camp
        const newAllocatedItem: InventoryItem = {
          id: `inv-alloc-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          name: sourceItem.name,
          category: sourceItem.category,
          quantity: quantityToDispatch,
          criticalLimit: Math.round(sourceItem.criticalLimit / 4) || 20,
          unit: sourceItem.unit,
          allocatedCamp: targetCamp.name,
          lastUpdated: 'Just now',
          status: 'In Stock'
        };
        return [newAllocatedItem, ...afterSubtraction];
      }
    });

    // Record the general recent log
    const logisticalLog = {
      id: `dispatch-${Date.now()}`,
      volunteerName: `LOGISTICS CARGO #${Date.now().toString().slice(-4)}`,
      incidentType: `Supply dispatched to ${targetCamp.name}`,
      role: `Moved ${quantityToDispatch} ${sourceItem.unit} of ${sourceItem.name}`,
      signedUpAt: 'Just now'
    };
    setRecentLogs(prev => [logisticalLog, ...prev]);

    // Record detailed dispatch/received history
    setDispatchHistory(prev => [
      {
        id: `dh-${Date.now()}`,
        itemName: sourceItem.name,
        quantity: quantityToDispatch,
        unit: sourceItem.unit,
        fromCamp: sourceItem.allocatedCamp,
        toCampName: targetCamp.name,
        timestamp: 'Just now'
      },
      ...prev
    ]);
  };

  // Logical Handler 3: Delete raw item catalog entry from inventory list
  const handleDeleteInventoryItem = async (id: string) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
    if (isSupabaseConfigured()) {
      try {
        await inventoryService.delete(id);
      } catch (err) {
        console.error('Failed to delet item in Supabase:', err);
      }
    }
  };

  // Logical Handler 4: Report / file new hazardous incident report on operations board
  const handleAddIncident = async (newIncident: Omit<IncidentReport, 'id' | 'timestamp' | 'volunteersSignedUp'>) => {
    const freshId = `inc-${Date.now().toString().slice(-3)}`;
    const isCitizen = persona === 'Volunteer Responder' || session?.persona === 'Volunteer Responder';
    
    const hydrated: IncidentReport = {
      ...newIncident,
      id: freshId,
      timestamp: 'Just now',
      volunteersSignedUp: 0,
      signUpLog: [],
      approved: isCitizen ? false : true
    };

    setIncidents((prev) => [hydrated, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        await incidentsService.create(hydrated);
      } catch (err) {
        console.error('Failed to file incident report in Supabase database:', err);
      }
    }
  };

  // Logical Handler 4B: Approve community incident submissions
  const handleApproveIncident = async (incidentId: string) => {
    setIncidents((prev) => 
      prev.map((inc) => {
        if (inc.id === incidentId) {
          return { ...inc, approved: true, status: 'Verified' };
        }
        return inc;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await incidentsService.update(incidentId, { approved: true, status: 'Verified' });
      } catch (err) {
        console.error('Failed to approve incident in Supabase:', err);
      }
    }

    // Auto post official precaution matching this incident (Requirement 7)
    const approvedIncident = incidents.find(i => i.id === incidentId);
    if (approvedIncident) {
      const typeStr = approvedIncident.type.toLowerCase();
      let disasterClass = 'Other';
      let matchingRules: string[] = [];

      if (typeStr.includes('flood') || typeStr.includes('water') || typeStr.includes('inundation')) {
        disasterClass = 'Flood';
        matchingRules = [
          'Stay completely clear of open water drains and submerged electrical poles.',
          'Secure high-calorie provisions, ready dry rations, and fresh drinking water bags.',
          'Quickly transport the surrounding locality directly to the nearest Relief Shelter.'
        ];
      } else if (typeStr.includes('landslide') || typeStr.includes('mud') || typeStr.includes('debris')) {
        disasterClass = 'Landslide';
        matchingRules = [
          'Evacuate moving clay trails, cliffs, and falling stone regions instantly.',
          'Wrap all physical Aadhaar cards and mobile units within dry waterproof bags.',
          'Signal NDEA central operators of any trapped citizen positions.'
        ];
      } else if (typeStr.includes('cyclone') || typeStr.includes('storm_surge') || typeStr.includes('wind')) {
        disasterClass = 'Cyclone';
        matchingRules = [
          'Take refuge under solid concrete roofing and secure loose elements.',
          'Conserve phone cells and keep radio tracking boards running.',
          'Avoid standing near outer patio doors or glass shield surfaces.'
        ];
      } else if (typeStr.includes('fire')) {
        disasterClass = 'Fire';
        matchingRules = [
          'Affix a moist towel wrap on the face to screen out carbon monoxide particles.',
          'Follow illuminated guidance badges and keep close to the floor line.',
          'Check metal gates using the back of your hand before gripping knobs.'
        ];
      }

      if (matchingRules.length > 0) {
        const freshPrecaution: DisastrousPrecaution = {
          id: `pre-auto-${Date.now()}`,
          disasterType: disasterClass,
          title: `Emergency Protocols: Approved Advisor for ${approvedIncident.type.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '').trim()}`,
          precautions: matchingRules,
          postedBy: 'NDEA Control Command Centre',
          postedAt: 'Just now',
          active: true
        };
        setPrecautions(prev => [freshPrecaution, ...prev]);

        if (isSupabaseConfigured()) {
          try {
            await precautionsService.create(freshPrecaution);
          } catch (err) {
            console.error('Failed to post dynamic precaution map to Supabase:', err);
          }
        }
      }
    }
  };

  const handleAddPrecaution = async (newPrecaution: Omit<DisastrousPrecaution, 'id'>) => {
    const id = `pre-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const hydrated = { ...newPrecaution, id };
    setPrecautions((prev) => [hydrated, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        await precautionsService.create(hydrated);
      } catch (err) {
        console.error('Failed to register precaution in Supabase:', err);
      }
    }
  };

  const handleDeletePrecaution = async (id: string) => {
    setPrecautions((prev) => prev.filter(item => item.id !== id));
    if (isSupabaseConfigured()) {
      try {
        await precautionsService.delete(id);
      } catch (err) {
        console.error('Failed to purge precaution from Supabase:', err);
      }
    }
  };

  // Logical Handler 5: Trigger / Set up customized volunteer request drive for a specific disaster point
  const handleUpdateVolunteerDrive = async (
    incidentId: string, 
    required: number, 
    active: boolean, 
    message: string, 
    roles: string[]
  ) => {
    setIncidents((prev) => 
      prev.map((inc) => {
        if (inc.id === incidentId) {
          return {
            ...inc,
            volunteersRequired: required,
            volunteerRequestActive: active,
            recruitmentMessage: message,
            requestedRoles: roles
          };
        }
        return inc;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await incidentsService.update(incidentId, {
          volunteersRequired: required,
          volunteerRequestActive: active,
          recruitmentMessage: message,
          requestedRoles: roles
        });
      } catch (err) {
        console.error('Failed to toggle volunteer drive in Supabase:', err);
      }
    }
  };

  // Logical Handler 6: Direct Simulated SignUp for a specific disaster incident
  const handleSimulateSpecificSignUp = async (incidentId: string, volunteerName: string, role: string) => {
    const matchedInc = incidents.find(i => i.id === incidentId);
    if (matchedInc && matchedInc.volunteersSignedUp >= matchedInc.volunteersRequired) {
      return false;
    }

    const randomAadhar = `${Math.floor(2000 + Math.random() * 7000)} ${Math.floor(1000 + Math.random() * 8000)} ${Math.floor(1000 + Math.random() * 9000)}`;
    const randomPhone = `984${Math.floor(10 + Math.random() * 89)} ${Math.floor(10000 + Math.random() * 89999)}`;
    const randomAge = Math.floor(18 + Math.random() * 48);

    setIncidents((prev) => 
      prev.map((inc) => {
        if (inc.id === incidentId) {
          if (inc.volunteersSignedUp >= inc.volunteersRequired) {
            return inc;
          }
          const updatedSignedUpCount = inc.volunteersSignedUp + 1;

          const newSignupItem = {
            id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
            volunteerName,
            role,
            signedUpAt: 'Just now',
            aadhar: randomAadhar,
            phone: randomPhone,
            age: randomAge
          };

          return {
            ...inc,
            volunteersSignedUp: updatedSignedUpCount,
            signUpLog: [newSignupItem, ...(inc.signUpLog || [])]
          };
        }
        return inc;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await incidentsService.signupVolunteer(incidentId, {
          name: volunteerName,
          role: role,
          aadhar: randomAadhar,
          phone: randomPhone,
          age: randomAge
        });
      } catch (err) {
        console.error('Failed to register signup with Supabase records:', err);
      }
    }

    // Push into overall feed log
    const targetIncident = incidents.find(i => i.id === incidentId);
    if (targetIncident) {
      const globalLogItem = {
        id: `global-log-${Date.now()}`,
        volunteerName,
        incidentType: targetIncident.type.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '').trim(),
        role,
        signedUpAt: 'Just now'
      };
      setRecentLogs((prev) => [globalLogItem, ...prev]);
    }
    return true;
  };

  // Logical Handler 7: Simulates rapid random signups across ANY randomly selected volunteer request drive list
  const handleSimulateOverallSignUp = () => {
    const activeRecruitingIncidents = incidents.filter(i => i.volunteerRequestActive && i.volunteersSignedUp < i.volunteersRequired);
    if (activeRecruitingIncidents.length === 0) {
      alert("⚠️ No active volunteer recruitment drives under target limits found!\n\nPlease review 'Incidents & Mobilization' and configure drives with larger quotas or activate new requests.");
      return;
    }

    // Pick random incident
    const chosenIncident = activeRecruitingIncidents[Math.floor(Math.random() * activeRecruitingIncidents.length)];
    
    // Choose random citizen identifier
    const chosenName = VOLUNTEER_NAMES_POOL[Math.floor(Math.random() * VOLUNTEER_NAMES_POOL.length)];
    
    // Choose registered target role
    const potentialRoles = chosenIncident.requestedRoles && chosenIncident.requestedRoles.length > 0
      ? chosenIncident.requestedRoles 
      : ['Crisis Logistics Assistant'];
    const chosenRole = potentialRoles[Math.floor(Math.random() * potentialRoles.length)];

    handleSimulateSpecificSignUp(chosenIncident.id, chosenName, chosenRole);
  };

  // Logical Handler 8: Increase / decrease occupancy levels in relief shelter camps
  const handleUpdateCampOccupancy = async (campId: string, delta: number) => {
    const camp = camps.find(c => c.id === campId);
    if (!camp) return;
    const modifiedOccuped = Math.max(0, Math.min(camp.capacity, camp.occupied + delta));
    const nextStatus = modifiedOccuped >= camp.capacity ? 'Full' : modifiedOccuped >= camp.capacity * 0.85 ? 'Almost Full' : 'Available';

    setCamps((prev) => 
      prev.map((c) => {
        if (c.id === campId) {
          return {
            ...c,
            occupied: modifiedOccuped,
            status: nextStatus as any
          };
        }
        return c;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await reliefCampsService.update(campId, {
          occupied: modifiedOccuped,
          status: nextStatus as any
        });
      } catch (err) {
        console.error('Failed to notify Supabase of camp occupancy update:', err);
      }
    }
  };

  // Logical Handler 8B: Update maximum bed capacity of a relief shelter
  const handleUpdateCampCapacity = async (campId: string, newCapacity: number) => {
    const camp = camps.find(c => c.id === campId);
    if (!camp) return;
    const nextStatus = camp.occupied >= newCapacity ? 'Full' : camp.occupied >= newCapacity * 0.85 ? 'Almost Full' : 'Available';

    setCamps((prev) =>
      prev.map((c) => {
        if (c.id === campId) {
          return {
            ...c,
            capacity: newCapacity,
            status: nextStatus as any
          };
        }
        return c;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await reliefCampsService.update(campId, {
          capacity: newCapacity,
          status: nextStatus as any
        });
      } catch (err) {
        console.error('Failed to update camp capacity in Supabase:', err);
      }
    }
  };

  // Logical Handler 9: Register brand new relief camp shelter
  const handleAddCamp = async (newCamp: Omit<ReliefCamp, 'id' | 'status'>) => {
    const freshId = `camp-${Date.now().toString().slice(-3)}`;
    const statusValue = newCamp.occupied >= newCamp.capacity ? 'Full' : newCamp.occupied >= newCamp.capacity * 0.85 ? 'Almost Full' : 'Available';
    const hydratedCamp: ReliefCamp = {
      ...newCamp,
      id: freshId,
      status: statusValue as any
    };

    setCamps((prev) => [hydratedCamp, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        await reliefCampsService.create(hydratedCamp);
      } catch (err) {
        console.error('Failed to index relief shelter in Supabase:', err);
      }
    }
  };

  // Missing Person logical handlers
  const handleAddMissingPerson = async (newReport: Omit<MissingPersonReport, 'id' | 'approved'>) => {
    const randomSuffix = Math.random().toString(36).slice(2, 7);
    const nextId = `miss-${Date.now().toString().slice(-4)}-${randomSuffix}`;
    const report: MissingPersonReport = {
      ...newReport,
      id: nextId,
      approved: persona === 'Super Administrator' // Requires authorization unless admin
    };
    setMissingPeople((prev) => [report, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        await missingPersonService.create(report);
      } catch (err) {
        console.error('Failed to sync missing person report with Supabase:', err);
      }
    }

    // Create a citizen portal signal sync log
    const syncLog = {
      id: `log-missing-${Date.now()}-${randomSuffix}`,
      volunteerName: `SEARCH DESK #${Date.now().toString().slice(-4)}`,
      incidentType: `Missing Person Reported`,
      role: `Bulletin created for ${newReport.name}`,
      signedUpAt: 'Just now'
    };
    setRecentLogs((prev) => [syncLog, ...prev]);
  };

  const handleUpdateMissingStatus = async (id: string, nextStatus: MissingPersonReport['status']) => {
    const match = missingPeople.find(p => p.id === id);

    setMissingPeople((prev) => 
      prev.map((person) => {
        if (person.id === id) {
          return { ...person, status: nextStatus };
        }
        return person;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await missingPersonService.update(id, { status: nextStatus });
      } catch (err) {
        console.error('Failed to update status in Supabase:', err);
      }
    }

    if (match) {
      const isReunited = nextStatus === 'Safe/Reunited';
      const randomSuffix = Math.random().toString(36).slice(2, 7);
      const changeLog = {
        id: `log-update-${Date.now()}-${randomSuffix}`,
        volunteerName: `SEARCH REGISTRY`,
        incidentType: isReunited ? 'Reunited Safely' : 'Citizen Located',
        role: `${match.name} status updated to ${nextStatus}`,
        signedUpAt: 'Just now'
      };
      setRecentLogs((prev) => [changeLog, ...prev]);
    }
  };

  // Lost & Found logical handlers
  const handleAddLostItem = async (newItem: Omit<LostAndFoundReport, 'id' | 'reportedAt' | 'approved'>) => {
    const randomSuffix = Math.random().toString(36).slice(2, 7);
    const nextId = `lf-${Date.now().toString().slice(-4)}-${randomSuffix}`;
    const item: LostAndFoundReport = {
      ...newItem,
      id: nextId,
      reportedAt: 'Just now',
      approved: persona === 'Super Administrator' // Requires authorization unless admin
    };
    setLostFoundItems((prev) => [item, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        await lostAndFoundService.create(item);
      } catch (err) {
        console.error('Failed to create found reporting in Supabase:', err);
      }
    }

    const itemLog = {
      id: `log-item-${Date.now()}-${randomSuffix}`,
      volunteerName: `CAMP LAND STORES`,
      incidentType: `Recovered Belonging`,
      role: `Cataloged "${newItem.itemName}" at depot`,
      signedUpAt: 'Just now'
    };
    setRecentLogs((prev) => [itemLog, ...prev]);
  };

  const handleClaimLostItem = async (id: string, claimant: string, claimantAadhar?: string, claimantPhone?: string) => {
    const match = lostFoundItems.find(i => i.id === id);

    setLostFoundItems((prev) => 
      prev.map((item) => {
        if (item.id === id) {
          return { 
            ...item, 
            status: 'Claimed', 
            claimedBy: claimant,
            claimantAadhar: claimantAadhar || item.claimantAadhar,
            claimantPhone: claimantPhone || item.claimantPhone
          };
        }
        return item;
      })
    );

    if (isSupabaseConfigured()) {
      try {
        await lostAndFoundService.update(id, {
          status: 'Claimed',
          claimedBy: claimant,
          claimantAadhar,
          claimantPhone
        });
      } catch (err) {
         console.error('Failed to handover claims to Supabase registry:', err);
      }
    }

    if (match) {
      const randomSuffix = Math.random().toString(36).slice(2, 7);
      const claimLog = {
        id: `log-claim-${Date.now()}-${randomSuffix}`,
        volunteerName: `SECURE HANDOVER`,
        incidentType: 'Claim Authorization',
        role: `"${match.itemName}" hand-delivered to ${claimant}`,
        signedUpAt: 'Just now'
      };
      setRecentLogs((prev) => [claimLog, ...prev]);
    }
  };

  // Administration Authorization Callbacks
  const handleApproveMissing = async (id: string) => {
    setMissingPeople(prev => prev.map(p => p.id === id ? { ...p, approved: true } : p));
    if (isSupabaseConfigured()) {
      try {
        await missingPersonService.update(id, { approved: true });
      } catch (err) {
        console.error('Failed to approve missing report:', err);
      }
    }
  };

  const handleRejectMissing = async (id: string) => {
    setMissingPeople(prev => prev.filter(p => p.id !== id));
    if (isSupabaseConfigured()) {
      try {
        await missingPersonService.delete(id);
      } catch (err) {
        console.error('Failed to reject and delete missing report:', err);
      }
    }
  };

  const handleApproveLostItem = async (id: string) => {
    setLostFoundItems(prev => prev.map(item => item.id === id ? { ...item, approved: true } : item));
    if (isSupabaseConfigured()) {
      try {
        await lostAndFoundService.update(id, { approved: true });
      } catch (err) {
        console.error('Failed to approve lost/found item:', err);
      }
    }
  };

  const handleRejectLostItem = async (id: string) => {
    setLostFoundItems(prev => prev.filter(item => item.id !== id));
    if (isSupabaseConfigured()) {
      try {
        await lostAndFoundService.delete(id);
      } catch (err) {
        console.error('Failed to reject and discard lost/found item:', err);
      }
    }
  };

  // Full simulation wipe-out reset state
  const handleResetData = () => {
    if (window.confirm("Restore factory default emergency telemetry values?")) {
      setIncidents(INITIAL_INCIDENTS);
      setInventory(INITIAL_INVENTORY);
      setCamps(INITIAL_CAMPS);
      setAlerts(INITIAL_ALERTS);
      setMissingPeople(INITIAL_MISSING_PEOPLE);
      setLostFoundItems(INITIAL_LOST_FOUND_ITEMS);
      setRecentLogs([
        { id: 'log-seed-1', volunteerName: 'Siddharth Nair', incidentType: 'Coastal Inundation', role: 'Boat Navigators', signedUpAt: '12 mins ago' },
        { id: 'log-seed-2', volunteerName: 'Dr. Priya Murthy', incidentType: 'Coastal Inundation', role: 'Paramedics', signedUpAt: '8 mins ago' },
        { id: 'log-seed-3', volunteerName: 'Vikram Seth', incidentType: 'Coastal Inundation', role: 'Heavy Load Evacuation Support', signedUpAt: '4 mins ago' }
      ]);
    }
  };

  if (!session) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="h-screen bg-slate-50 flex font-sans overflow-hidden text-slate-800 selection:bg-emerald-500 selection:text-white">
      
      {/* 1. Left Side Admin Navigation Bar */}
      <AdminSidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        persona={persona}
        setPersona={setPersona}
        onResetData={handleResetData}
        systemLastUpdateTime={lastUpdateTime}
        userSession={session}
        onLogout={handleLogout}
      />

      {/* 2. Main High-Contrast Information Workspace Container */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        
        {/* Superior Website Admin Toolbar Banner */}
        <header className="bg-slate-900 text-slate-350 border-b border-slate-800 shrink-0 h-16 flex items-center justify-between px-6 select-none shadow-xs">
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Satellite Tele-Guard Feed Active
            </span>
            <span className="text-slate-600">|</span>
            {supabaseConnected ? (
              <span className="flex items-center gap-1.5 text-emerald-400 font-extrabold font-mono text-[10px]">
                <Database className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                SUPABASE LIVE
              </span>
            ) : loadingDb ? (
              <span className="flex items-center gap-1.5 text-amber-400 font-bold font-mono text-[10px]">
                <Database className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                SYNCING TELEMETRY...
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-slate-400 font-medium font-mono text-[10px]">
                <Database className="w-3.5 h-3.5 text-slate-500" />
                OFFLINE SANDBOX
              </span>
            )}
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Standard UTC Target Space: <strong className="font-mono text-slate-200">2026-05-22 12:05:06</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Persona Flag display */}
            <div className="flex items-center gap-2 text-right">
              <span className="block text-[10px] text-slate-500 font-mono uppercase font-bold text-slate-400">OPERATIONAL AUTHORITY</span>
              <span className="block text-xs font-extrabold text-white leading-none">
                {persona}
              </span>
            </div>

            {/* Quick Badge indicator */}
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-emerald-400 font-extrabold text-xs">
              DMS
            </div>
          </div>
        </header>

        {/* Dynamic content portal depending on our Active Admin Tabs */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 max-w-7xl w-full mx-auto">
          
          {/* TAB 1: CONTROL ROOM OVERVIEW */}
          {activeTab === AppActiveTab.OVERVIEW && (
            <OverviewPage 
              incidents={incidents}
              inventory={inventory}
              camps={camps}
              alerts={alerts}
              onNavigate={(tab) => setActiveTab(tab)}
              onSimulateOverallSignUp={handleSimulateOverallSignUp}
              recentLogs={recentLogs}
              persona={persona}
            />
          )}

          {/* CITIZEN & VOLUNTEER PUBLIC PORTAL */}
          {activeTab === AppActiveTab.CITIZEN_PORTAL && (
            <CitizenPortal 
              incidents={incidents}
              camps={camps}
              onAddIncident={handleAddIncident}
              onSimulateSpecificSignUp={handleSimulateSpecificSignUp}
              persona={persona}
            />
          )}

          {/* TAB: LOST & FOUND AND MISSING PERSONS REGISTRY */}
          {activeTab === AppActiveTab.MISSING_REGISTRY && (
            <PeopleRegistry 
              camps={camps}
              missingPeople={missingPeople}
              lostFoundItems={lostFoundItems}
              onAddMissingPerson={handleAddMissingPerson}
              onUpdateMissingStatus={handleUpdateMissingStatus}
              onAddLostFoundItem={handleAddLostItem}
              onClaimLostFoundItem={handleClaimLostItem}
              persona={persona}
            />
          )}

          {/* TAB 2: MOBILIZATION AND VOLUNTEER DRIVES */}
          {activeTab === AppActiveTab.INCIDENTS && persona !== 'Volunteer Responder' && (
            <IncidentHub 
              incidents={incidents}
              persona={persona}
              onAddIncident={handleAddIncident}
              onUpdateVolunteerDrive={handleUpdateVolunteerDrive}
              onSimulateSpecificSignUp={handleSimulateSpecificSignUp}
              onApproveIncident={handleApproveIncident}
            />
          )}

          {/* TAB 3: ASSETS AND INVENTORY MANAGEMENT */}
          {activeTab === AppActiveTab.INVENTORY && (
            <InventoryManagement 
              items={inventory}
              camps={camps}
              onAddItem={handleAddInventoryItem}
              onDispatchStock={handleDispatchStockToCamp}
              onDeleteItem={handleDeleteInventoryItem}
              onUpdateItemQuantity={handleUpdateInventoryQuantity}
              dispatchHistory={dispatchHistory}
            />
          )}

          {/* TAB 4: RELIEF SHELTERS */}
          {activeTab === AppActiveTab.CAMPS && (
            <CampDirectory 
              camps={camps}
              onUpdateCampOccupancy={handleUpdateCampOccupancy}
              onUpdateCampCapacity={handleUpdateCampCapacity}
              onAddCamp={handleAddCamp}
              persona={persona}
            />
          )}

          {/* TAB: AUTHORIZATIONS MANAGER */}
          {activeTab === AppActiveTab.AUTHORIZATIONS && (
            <Authorization 
              missingPeople={missingPeople}
              lostFoundItems={lostFoundItems}
              onApproveMissing={handleApproveMissing}
              onRejectMissing={handleRejectMissing}
              onApproveLostItem={handleApproveLostItem}
              onRejectLostItem={handleRejectLostItem}
              camps={camps}
            />
          )}

          {/* TAB: EMERGENCY PRECAUTIONS ADVISORY HUB */}
          {activeTab === AppActiveTab.PRECAUTIONS && (
            <Precautions 
              precautions={precautions}
              onAddPrecaution={handleAddPrecaution}
              onDeletePrecaution={handleDeletePrecaution}
              persona={persona}
            />
          )}

        </main>

        {/* Global Footer */}
        <footer className="bg-white border-t border-slate-200/80 py-4 px-6 h-12 shrink-0 flex justify-between items-center text-[10px] font-semibold tracking-wide text-slate-400 select-none">
          <p>© 2026 Disaster Management Administration Center (DMS-NDEA) • National Security Telemetry System</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1 text-emerald-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Secure Server Grid Online
            </span>
            <span>Version v4.8a3</span>
          </div>
        </footer>

      </div>

    </div>
  );
}
